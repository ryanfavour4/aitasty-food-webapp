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
import { toSubunit, fromSubunit } from "../currency";

const PAYSTACK_API_BASE = "https://api.paystack.co";

/**
 * Constant-time string comparison to prevent timing attacks.
 */
export function timingSafeCompare(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

export class PaystackProvider implements PaymentProviderClient {
  readonly providerName = "paystack" as const;
  private readonly secretKey: string;
  private readonly webhookSecret: string;

  /**
   * @param secretKey Paystack secret API key (sk_test_... or sk_live_...)
   * @param webhookSecret Paystack webhook signing secret (whsec_...), or comma-separated list during rotation
   */
  constructor(secretKey?: string, webhookSecret?: string) {
    this.secretKey = secretKey || process.env.PAYSTACK_SECRET_KEY || "";
    this.webhookSecret =
      webhookSecret ||
      process.env.PAYSTACK_WEBHOOK_SECRET ||
      this.secretKey;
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
        error: "Paystack secret key is not configured.",
      };
    }

    try {
      // Convert amount to currency-appropriate lowest subunit
      const amountInSubunits = toSubunit(params.amount, params.currency, "paystack");

      const payload = {
        reference: params.reference,
        amount: amountInSubunits,
        currency: params.currency.toUpperCase(),
        email: params.customerEmail,
        callback_url: params.callbackUrl,
        metadata: {
          ...params.metadata,
          customerName: params.customerName,
        },
      };

      const response = await fetch(`${PAYSTACK_API_BASE}/transaction/initialize`, {
        method: "POST",
        headers: this.getHeaders(),
        body: JSON.stringify(payload),
      });

      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.status) {
        return {
          success: false,
          reference: params.reference,
          error: data?.message || "Failed to initialize Paystack transaction.",
          rawResponse: data,
        };
      }

      return {
        success: true,
        reference: params.reference,
        authorizationUrl: data.data.authorization_url,
        accessCode: data.data.access_code,
        providerReference: data.data.reference,
        rawResponse: data,
      };
    } catch (error) {
      return {
        success: false,
        reference: params.reference,
        error: error instanceof Error ? error.message : "Network error contacting Paystack.",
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
        error: "Paystack secret key is not configured.",
      };
    }

    try {
      const response = await fetch(
        `${PAYSTACK_API_BASE}/transaction/verify/${encodeURIComponent(params.reference)}`,
        {
          method: "GET",
          headers: this.getHeaders(),
        }
      );

      const data = await response.json().catch(() => null);

      if (!response.ok || !data?.status) {
        return {
          success: false,
          status: "failed",
          reference: params.reference,
          amount: 0,
          currency: params.expectedCurrency || "NGN",
          error: data?.message || "Failed to verify Paystack transaction.",
          rawResponse: data,
        };
      }

      const tx = data.data;
      const verifiedCurrency = (tx.currency || "").toUpperCase();
      // Convert subunit amount back to standard currency units using currency exponent rules
      const verifiedAmount = fromSubunit(tx.amount || 0, verifiedCurrency, "paystack");

      // Guard: Amount mismatch validation against trusted database expectation
      if (
        params.expectedAmount !== undefined &&
        Math.abs(verifiedAmount - params.expectedAmount) >= 0.01
      ) {
        return {
          success: false,
          status: "failed",
          reference: params.reference,
          providerReference: tx.reference,
          providerTransactionId: String(tx.id),
          amount: verifiedAmount,
          currency: verifiedCurrency,
          error: `Amount mismatch: expected ${params.expectedAmount}, received ${verifiedAmount}`,
          rawResponse: data,
        };
      }

      // Guard: Currency mismatch validation against trusted database expectation
      if (
        params.expectedCurrency !== undefined &&
        verifiedCurrency !== params.expectedCurrency.toUpperCase()
      ) {
        return {
          success: false,
          status: "failed",
          reference: params.reference,
          providerReference: tx.reference,
          providerTransactionId: String(tx.id),
          amount: verifiedAmount,
          currency: verifiedCurrency,
          error: `Currency mismatch: expected ${params.expectedCurrency}, received ${verifiedCurrency}`,
          rawResponse: data,
        };
      }

      // Guard: Reference mismatch validation
      if (tx.reference && tx.reference !== params.reference) {
        return {
          success: false,
          status: "failed",
          reference: params.reference,
          providerReference: tx.reference,
          providerTransactionId: String(tx.id),
          amount: verifiedAmount,
          currency: verifiedCurrency,
          error: `Reference mismatch: expected ${params.reference}, received ${tx.reference}`,
          rawResponse: data,
        };
      }

      // Map Paystack status to standard internal PaymentStatus
      let mappedStatus: PaymentStatus = "processing";
      if (tx.status === "success") {
        mappedStatus = "successful";
      } else if (tx.status === "failed") {
        mappedStatus = "failed";
      } else if (tx.status === "abandoned") {
        mappedStatus = "abandoned";
      }

      return {
        success: mappedStatus === "successful",
        status: mappedStatus,
        reference: tx.reference || params.reference,
        providerReference: tx.reference,
        providerTransactionId: String(tx.id),
        amount: verifiedAmount,
        currency: verifiedCurrency,
        paidAt: tx.paid_at ? new Date(tx.paid_at) : undefined,
        customerEmail: tx.customer?.email,
        channel: tx.channel,
        metadata: tx.metadata,
        rawResponse: data,
      };
    } catch (error) {
      return {
        success: false,
        status: "failed",
        reference: params.reference,
        amount: 0,
        currency: params.expectedCurrency || "NGN",
        error: error instanceof Error ? error.message : "Network error contacting Paystack.",
      };
    }
  }

  /**
   * Verifies incoming webhook signatures supporting both:
   * 1. Modern Paystack-Signature header: `t=...,v1=...` with timestamp validation (5m tolerance)
   *    and HMAC-SHA512 over `${t}.${rawBody}`, supporting secret rotation and multiple signatures.
   * 2. Legacy x-paystack-signature header: raw hex HMAC-SHA512 over `${rawBody}`.
   */
  async verifyWebhook(
    params: WebhookVerificationParams
  ): Promise<WebhookVerificationResult> {
    const rawHeader = params.signatureHeader?.trim();

    if (!rawHeader) {
      return {
        isValid: false,
        error: "Missing Paystack signature header.",
      };
    }

    // Split configured webhook secrets to support secret rotation (comma-separated secrets)
    const secrets = (this.webhookSecret || this.secretKey)
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    if (secrets.length === 0) {
      return {
        isValid: false,
        error: "Paystack webhook secret key is not configured.",
      };
    }

    let isSignatureValid = false;

    // Detect header format: Newer Paystack-Signature contains "t=" and "v1="
    if (rawHeader.includes("t=") && rawHeader.includes("v1=")) {
      // 1. Parse timestamp (t) and signature(s) (v1)
      const elements = rawHeader.split(",").map((el) => el.trim());
      const timestampElement = elements.find((el) => el.startsWith("t="));
      const signatureElements = elements.filter((el) => el.startsWith("v1="));

      if (!timestampElement || signatureElements.length === 0) {
        return {
          isValid: false,
          error: "Malformed Paystack-Signature header format.",
        };
      }

      const timestampStr = timestampElement.substring(2);
      const timestampSec = parseInt(timestampStr, 10);

      if (isNaN(timestampSec) || String(timestampSec) !== timestampStr) {
        return {
          isValid: false,
          error: "Invalid timestamp format in Paystack-Signature.",
        };
      }

      // 2. Validate timestamp against replay attacks (default 300 seconds / 5 minutes)
      const currentSec =
        params.currentTimestamp !== undefined
          ? params.currentTimestamp
          : Math.floor(Date.now() / 1000);
      const tolerance = params.toleranceSeconds ?? 300;

      if (Math.abs(currentSec - timestampSec) > tolerance) {
        return {
          isValid: false,
          error: `Paystack-Signature timestamp outside tolerance window (${Math.abs(currentSec - timestampSec)}s > ${tolerance}s).`,
        };
      }

      // 3. Construct signed payload: "${timestamp}.${rawBody}"
      const signedPayload = `${timestampStr}.${params.rawBody}`;

      // Extract all v1 signatures (handling both "v1=whk_xxx:hex" and "v1=hex")
      const candidateSignatures = signatureElements.map((el) => {
        const value = el.substring(3);
        const colonIdx = value.indexOf(":");
        return colonIdx !== -1 ? value.substring(colonIdx + 1).toLowerCase() : value.toLowerCase();
      });

      // 4. Test each configured secret against candidate signatures using constant-time comparison
      for (const secret of secrets) {
        const computedSignature = crypto
          .createHmac("sha512", secret)
          .update(signedPayload, "utf8")
          .digest("hex")
          .toLowerCase();

        for (const candidate of candidateSignatures) {
          if (timingSafeCompare(computedSignature, candidate)) {
            isSignatureValid = true;
            break;
          }
        }
        if (isSignatureValid) {
          break;
        }
      }
    } else {
      // Legacy x-paystack-signature format: raw hex HMAC-SHA512 over params.rawBody
      const rawSignature = rawHeader.toLowerCase();

      for (const secret of secrets) {
        const computedSignature = crypto
          .createHmac("sha512", secret)
          .update(params.rawBody, "utf8")
          .digest("hex")
          .toLowerCase();

        if (timingSafeCompare(computedSignature, rawSignature)) {
          isSignatureValid = true;
          break;
        }
      }
    }

    if (!isSignatureValid) {
      return {
        isValid: false,
        error: "Invalid Paystack webhook signature.",
      };
    }

    try {
      const payload = JSON.parse(params.rawBody);
      const event = payload.event;
      const data = payload.data || {};
      const currency = data.currency ? data.currency.toUpperCase() : undefined;
      const amount = data.amount && currency ? fromSubunit(data.amount, currency, "paystack") : undefined;

      let status: PaymentStatus = "processing";
      if (event === "charge.success" && data.status === "success") {
        status = "successful";
      } else if (data.status === "failed") {
        status = "failed";
      } else if (data.status === "abandoned") {
        status = "abandoned";
      }

      return {
        isValid: true,
        event,
        reference: data.reference,
        providerTransactionId: data.id ? String(data.id) : undefined,
        amount,
        currency,
        status,
        customerEmail: data.customer?.email,
        rawPayload: payload,
      };
    } catch (error) {
      return {
        isValid: false,
        error: error instanceof Error ? error.message : "Error verifying Paystack webhook payload.",
      };
    }
  }
}
