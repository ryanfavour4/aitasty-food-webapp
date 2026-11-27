import "server-only";
import crypto from "crypto";
import {
  PaymentProvider,
  PaymentProviderClient,
  InitializePaymentParams,
  InitializePaymentResult,
  VerifyPaymentParams,
  VerifyPaymentResult,
} from "./types";
import { PaystackProvider } from "./providers/paystack";
import { FlutterwaveProvider } from "./providers/flutterwave";

/**
 * Returns the requested payment provider client instance.
 * Allows new payment providers to be plugged in without rewriting application payment logic.
 */
export function getPaymentProvider(provider: PaymentProvider): PaymentProviderClient {
  switch (provider) {
    case "paystack":
      return new PaystackProvider();
    case "flutterwave":
      return new FlutterwaveProvider();
    default:
      throw new Error(`Unsupported payment provider: ${provider}`);
  }
}

/**
 * Generates an internal collision-resistant transaction reference.
 * Format: TXN-{timestamp}-{randomBytes}
 */
export function generateTransactionReference(prefix = "TXN"): string {
  const timestamp = Date.now().toString(36).toUpperCase();
  const randomSuffix = crypto.randomBytes(4).toString("hex").toUpperCase();
  return `${prefix}-${timestamp}-${randomSuffix}`;
}

/**
 * High-level helper to initialize a payment through any supported provider.
 */
export async function initializePayment(
  provider: PaymentProvider,
  params: InitializePaymentParams
): Promise<InitializePaymentResult> {
  const client = getPaymentProvider(provider);
  return client.initializePayment(params);
}

/**
 * High-level helper to verify a payment with amount and currency tamper protection.
 */
export async function verifyPayment(
  provider: PaymentProvider,
  params: VerifyPaymentParams
): Promise<VerifyPaymentResult> {
  const client = getPaymentProvider(provider);
  return client.verifyPayment(params);
}
