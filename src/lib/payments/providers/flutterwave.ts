import "server-only";
import crypto from "crypto";
import {
  PaymentProviderClient,
  InitializePaymentParams,
  InitializePaymentResult,
  VerifyPaymentParams,
  VerifyPaymentResult,
  WebhookVerificationParams,
  WebhookVerificationResult,
  PaymentStatus,
} from "../types";

const FLUTTERWAVE_API_BASE = "https://api.flutterwave.com/v3";

function timingSafeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export class FlutterwaveProvider implements PaymentProviderClient {
  readonly providerName = "flutterwave" as const;
  private readonly secretKey: string;
  private readonly webhookSecretHash: string;

  constructor(secretKey?: string, webhookSecretHash?: string) {
    this.secretKey = secretKey || process.env.FLUTTERWAVE_SECRET_KEY || "";
    this.webhookSecretHash =
      webhookSecretHash || process.env.FLUTTERWAVE_WEBHOOK_SECRET_HASH || "";
  }

  private getHeaders(): HeadersInit {
    return {
      Authorization: `Bearer ${this.secretKey}`,
      "Content-Type": "application/json",
    };
  }

  async initializePayment(
    params: InitializePaymentParams
  ): Promise<InitializePaymentResult> {
    if (!this.secretKey) {
      return {
        success: false,
        reference: params.reference,
        error: "Flutterwave secret key is not configured.",
      };
    }

    try {
      const payload = {
        tx_ref: params.reference,
        amount: params.amount,
        currency: params.currency.toUpperCase(),
        redirect_url: params.callbackUrl,
        customer: {
          email: params.customerEmail,
          name: params.customerName || "Customer",
        },
        meta: params.metadata,
        customizations: {
          title: "AITasty Food Order",
          description: `Payment for transaction ${params.reference}`,
        },
      };

      const response = await fetch(`${FLUTTERWAVE_API_BASE}/payments`, {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok || data?.status !== "success" || !data?.data?.link) {
        return {
          success: false,
          reference: params.reference,
          error: data?.message || "Failed to initialize Flutterwave transaction.",
          rawResponse: data,
        };
      }

      return {
        success: true,
        reference: params.reference,
        authorizationUrl: data.data.link,
        rawResponse: data,
      };
    } catch (error) {
      return {
        success: false,
        reference: params.reference,
        error: error instanceof Error ? error.message : "Network error contacting Flutterwave.",
      };
    }
  }

  async verifyPayment(
    params: VerifyPaymentParams
  ): Promise<VerifyPaymentResult> {
    if (!this.secretKey) {
      return {
        success: false,
        status: "failed",
        reference: params.reference,
        amount: 0,
        currency: params.expectedCurrency || "NGN",
        error: "Flutterwave secret key is not configured.",
      };
    }

    try {
      // Official Flutterwave documentation: verify by ID if available, or by tx_ref
      const endpoint = params.providerTransactionId
        ? `${FLUTTERWAVE_API_BASE}/transactions/${encodeURIComponent(params.providerTransactionId)}/verify`
        : `${FLUTTERWAVE_API_BASE}/transactions/verify_by_reference?tx_ref=${encodeURIComponent(params.reference)}`;

      const response = await fetch(endpoint, {
        method: "GET",
        headers: this.getHeaders(),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok || data?.status !== "success") {
        return {
          success: false,
          status: "failed",
          reference: params.reference,
          amount: 0,
          currency: params.expectedCurrency || "NGN",
          error: data?.message || "Failed to verify Flutterwave transaction.",
          rawResponse: data,
        };
      }

      const tx = data.data;
      const verifiedAmount = Number(tx.amount || tx.charged_amount || 0);
      const verifiedCurrency = (tx.currency || "").toUpperCase();

      // Guard: Strict reference matching against internal transaction reference
      if (!tx.tx_ref || tx.tx_ref !== params.reference) {
        return {
          success: false,
          status: "failed",
          reference: params.reference,
          providerReference: tx.flw_ref,
          providerTransactionId: String(tx.id),
          amount: verifiedAmount,
          currency: verifiedCurrency,
          error: `Reference mismatch: expected ${params.reference}, received ${tx.tx_ref || "undefined"}`,
          rawResponse: data,
        };
      }

      // Guard: Amount tampering validation against trusted expectation
      if (
        params.expectedAmount !== undefined &&
        (verifiedAmount < params.expectedAmount || Math.abs(verifiedAmount - params.expectedAmount) >= 0.01)
      ) {
        return {
          success: false,
          status: "failed",
          reference: params.reference,
          providerReference: tx.flw_ref,
          providerTransactionId: String(tx.id),
          amount: verifiedAmount,
          currency: verifiedCurrency,
          error: `Amount mismatch: expected ${params.expectedAmount}, received ${verifiedAmount}`,
          rawResponse: data,
        };
      }

      // Guard: Currency mismatch validation against trusted expectation
      if (
        params.expectedCurrency !== undefined &&
        verifiedCurrency !== params.expectedCurrency.toUpperCase()
      ) {
        return {
          success: false,
          status: "failed",
          reference: params.reference,
          providerReference: tx.flw_ref,
          providerTransactionId: String(tx.id),
          amount: verifiedAmount,
          currency: verifiedCurrency,
          error: `Currency mismatch: expected ${params.expectedCurrency}, received ${verifiedCurrency}`,
          rawResponse: data,
        };
      }

      // Guard: Authoritative provider status check (must be explicitly "successful")
      let mappedStatus: PaymentStatus = "processing";
      if (tx.status === "successful") {
        mappedStatus = "successful";
      } else if (tx.status === "failed") {
        mappedStatus = "failed";
      } else if (tx.status === "cancelled") {
        mappedStatus = "cancelled";
      }

      return {
        success: mappedStatus === "successful",
        status: mappedStatus,
        reference: tx.tx_ref || params.reference,
        providerReference: tx.flw_ref,
        providerTransactionId: String(tx.id),
        amount: verifiedAmount,
        currency: verifiedCurrency,
        paidAt: tx.created_at ? new Date(tx.created_at) : undefined,
        customerEmail: tx.customer?.email,
        channel: tx.payment_type,
        metadata: tx.meta,
        rawResponse: data,
      };
    } catch (error) {
      return {
        success: false,
        status: "failed",
        reference: params.reference,
        amount: 0,
        currency: params.expectedCurrency || "NGN",
        error: error instanceof Error ? error.message : "Network error contacting Flutterwave.",
      };
    }
  }

  async verifyWebhook(
    params: WebhookVerificationParams
  ): Promise<WebhookVerificationResult> {
    if (!this.webhookSecretHash) {
      return {
        isValid: false,
        error: "Flutterwave webhook secret hash is not configured.",
      };
    }

    if (!params.signatureHeader) {
      return {
        isValid: false,
        error: "Missing verif-hash header.",
      };
    }

    try {
      const isSignatureValid = timingSafeCompare(
        params.signatureHeader,
        this.webhookSecretHash
      );

      if (!isSignatureValid) {
        return {
          isValid: false,
          error: "Invalid Flutterwave webhook signature hash.",
        };
      }

      const payload = JSON.parse(params.rawBody);
      const event = payload["event.type"] || payload.event || "charge.completed";
      const data = payload.data || payload;

      let status: PaymentStatus = "processing";
      if (data.status === "successful") {
        status = "successful";
      } else if (data.status === "failed") {
        status = "failed";
      } else if (data.status === "cancelled") {
        status = "cancelled";
      }

      return {
        isValid: true,
        event,
        reference: data.tx_ref,
        providerTransactionId: data.id ? String(data.id) : undefined,
        amount: data.amount ? Number(data.amount) : undefined,
        currency: data.currency ? data.currency.toUpperCase() : undefined,
        status,
        customerEmail: data.customer?.email,
        rawPayload: payload,
      };
    } catch (error) {
      return {
        isValid: false,
        error: error instanceof Error ? error.message : "Error verifying Flutterwave webhook payload.",
      };
    }
  }
}
