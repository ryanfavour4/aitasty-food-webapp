import "server-only";
import { PaymentProvider } from "./types";

/**
 * ISO-4217 zero-decimal currencies: Currencies without traditional subunits.
 */
const ZERO_DECIMAL_CURRENCIES = new Set([
  "BIF",
  "CLP",
  "DJF",
  "GNF",
  "JPY",
  "KMF",
  "KRW",
  "MGA",
  "PYG",
  "RWF",
  "UGX",
  "VND",
  "VUV",
  "XAF",
  "XPF",
]);

/**
 * ISO-4217 three-decimal currencies: Currencies with 1000 subunits per unit.
 */
const THREE_DECIMAL_CURRENCIES = new Set([
  "BHD",
  "IQD",
  "JOD",
  "KWD",
  "LYD",
  "OMR",
  "TND",
]);

/**
 * Returns the exponent (number of decimal places / subunit power) for a given currency code.
 *
 * Special provider rules:
 * - Paystack specifies that West African CFA franc (XOF) amounts must be submitted multiplied by 100.
 */
export function getCurrencyExponent(currency: string, provider?: PaymentProvider): number {
  const code = (currency || "").toUpperCase().trim();

  // Paystack special rule: XOF must be submitted multiplied by 100 per official Paystack documentation
  if (provider === "paystack" && code === "XOF") {
    return 2;
  }

  if (ZERO_DECIMAL_CURRENCIES.has(code)) {
    return 0;
  }

  if (THREE_DECIMAL_CURRENCIES.has(code)) {
    return 3;
  }

  // Default for standard currencies (NGN, GHS, ZAR, KES, USD, EUR, GBP, CAD, AUD)
  return 2;
}

/**
 * Converts a standard currency amount (e.g. 5000.00 NGN) to its lowest subunit (e.g. 500000 kobo).
 */
export function toSubunit(
  amount: number,
  currency: string,
  provider?: PaymentProvider
): number {
  const exponent = getCurrencyExponent(currency, provider);
  const factor = Math.pow(10, exponent);
  return Math.round(amount * factor);
}

/**
 * Converts a subunit amount (e.g. 500000 kobo) back to standard currency units (e.g. 5000.00 NGN).
 */
export function fromSubunit(
  subunitAmount: number,
  currency: string,
  provider?: PaymentProvider
): number {
  const exponent = getCurrencyExponent(currency, provider);
  const factor = Math.pow(10, exponent);
  return Math.round((subunitAmount / factor) * 1000) / 1000;
}
