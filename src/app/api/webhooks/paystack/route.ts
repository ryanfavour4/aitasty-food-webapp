import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connection";
import Transaction from "@/lib/db/models/transaction.model";
import { PaystackProvider } from "@/lib/payments/providers/paystack";

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    // Support both modern Paystack-Signature and legacy x-paystack-signature headers
    const signature =
      request.headers.get("paystack-signature") ||
      request.headers.get("x-paystack-signature");

    if (!signature) {
      return NextResponse.json(
        { error: "Missing Paystack signature header." },
        { status: 400 }
      );
    }

    const paystack = new PaystackProvider();
    const webhookResult = await paystack.verifyWebhook({
      rawBody,
      signatureHeader: signature,
    });

    if (!webhookResult.isValid) {
      return NextResponse.json(
        { error: webhookResult.error || "Invalid webhook signature." },
        { status: 400 }
      );
    }

    const reference = webhookResult.reference;

    if (!reference) {
      // Event received and cryptographically verified, but contains no transaction reference
      return NextResponse.json(
        { message: "Event ignored: no transaction reference." },
        { status: 200 }
      );
    }

    await connectDB();

    // Provider check: ensure reference belongs strictly to a Paystack transaction
    const transaction = await Transaction.findOne({
      transactionReference: reference,
      provider: "paystack",
    });

    if (!transaction) {
      // Return 200 to acknowledge webhook delivery for unrecorded/external transactions
      return NextResponse.json(
        { message: "Transaction reference not found in store for provider." },
        { status: 200 }
      );
    }

    // Idempotency: Ignore duplicate deliveries if already completed
    if (transaction.status === "successful") {
      return NextResponse.json(
        { message: "Transaction already completed." },
        { status: 200 }
      );
    }

    // Never trust webhook claims blindly: Authoritatively re-verify with Paystack API
    if (webhookResult.status === "successful") {
      const verified = await paystack.verifyPayment({
        reference,
        expectedAmount: transaction.amount,
        expectedCurrency: transaction.currency,
      });

      if (verified.success && verified.status === "successful") {
        // Concurrency Guard: Atomic update ensures only one concurrent request transitions to successful
        const updated = await Transaction.findOneAndUpdate(
          {
            transactionReference: reference,
            provider: "paystack",
            status: { $ne: "successful" },
          },
          {
            $set: {
              status: "successful",
              providerReference: verified.providerReference || transaction.providerReference,
              providerTransactionId: verified.providerTransactionId || transaction.providerTransactionId,
              verifiedAt: verified.paidAt || new Date(),
              webhookReceivedAt: new Date(),
              channel: verified.channel || transaction.channel,
            },
            $unset: {
              errorMessage: 1,
            },
          },
          { new: true }
        );

        if (!updated) {
          // Another concurrent webhook already marked this transaction as successful
          return NextResponse.json(
            { message: "Transaction already completed by concurrent request." },
            { status: 200 }
          );
        }
      } else {
        // Verification failed with provider API:
        // Concurrency Guard: ONLY mark as failed if still pending/processing.
        // NEVER overwrite an already successful transaction!
        await Transaction.findOneAndUpdate(
          {
            transactionReference: reference,
            provider: "paystack",
            status: { $in: ["pending", "processing"] },
          },
          {
            $set: {
              status: "failed",
              errorMessage: verified.error || "Payment verification failed with provider.",
              webhookReceivedAt: new Date(),
            },
          }
        );
      }
    } else if (webhookResult.status === "failed" || webhookResult.status === "abandoned") {
      // Concurrency Guard: ONLY transition to failed/abandoned if still pending/processing.
      // Out-of-order or late failure events CANNOT overwrite a successful transaction!
      await Transaction.findOneAndUpdate(
        {
          transactionReference: reference,
          provider: "paystack",
          status: { $in: ["pending", "processing"] },
        },
        {
          $set: {
            status: webhookResult.status,
            webhookReceivedAt: new Date(),
            errorMessage: `Payment marked as ${webhookResult.status} by provider webhook.`,
          },
        }
      );
    }

    return NextResponse.json({ received: true }, { status: 200 });
  } catch (error) {
    console.error("Paystack webhook processing error:", error);
    return NextResponse.json(
      { error: "Internal webhook processing error." },
      { status: 500 }
    );
  }
}
