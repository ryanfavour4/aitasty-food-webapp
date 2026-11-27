import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db/connection";
import Transaction from "@/lib/db/models/transaction.model";
import { FlutterwaveProvider } from "@/lib/payments/providers/flutterwave";

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("verif-hash");

    if (!signature) {
      return NextResponse.json(
        { error: "Missing verif-hash header." },
        { status: 400 }
      );
    }

    const flutterwave = new FlutterwaveProvider();
    const webhookResult = await flutterwave.verifyWebhook({
      rawBody,
      signatureHeader: signature,
    });

    if (!webhookResult.isValid) {
      return NextResponse.json(
        { error: webhookResult.error || "Invalid webhook signature hash." },
        { status: 400 }
      );
    }

    const reference = webhookResult.reference;

    if (!reference) {
      return NextResponse.json(
        { message: "Event ignored: no transaction reference." },
        { status: 200 }
      );
    }

    await connectDB();

    // Provider check: ensure reference belongs strictly to a Flutterwave transaction
    const transaction = await Transaction.findOne({
      transactionReference: reference,
      provider: "flutterwave",
    });

    if (!transaction) {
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

    // Never trust webhook claims blindly: Authoritatively re-verify with Flutterwave API
    if (webhookResult.status === "successful") {
      const verified = await flutterwave.verifyPayment({
        reference,
        providerTransactionId: webhookResult.providerTransactionId,
        expectedAmount: transaction.amount,
        expectedCurrency: transaction.currency,
      });

      if (verified.success && verified.status === "successful") {
        // Concurrency Guard: Atomic update ensures only one concurrent request transitions to successful
        const updated = await Transaction.findOneAndUpdate(
          {
            transactionReference: reference,
            provider: "flutterwave",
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
          return NextResponse.json(
            { message: "Transaction already completed by concurrent request." },
            { status: 200 }
          );
        }
      } else {
        // Concurrency Guard: ONLY mark as failed if still pending/processing.
        // NEVER overwrite an already successful transaction!
        await Transaction.findOneAndUpdate(
          {
            transactionReference: reference,
            provider: "flutterwave",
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
    } else if (webhookResult.status === "failed" || webhookResult.status === "cancelled") {
      // Concurrency Guard: ONLY transition to failed/cancelled if still pending/processing.
      // Out-of-order or late failure events CANNOT overwrite a successful transaction!
      await Transaction.findOneAndUpdate(
        {
          transactionReference: reference,
          provider: "flutterwave",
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
    console.error("Flutterwave webhook processing error:", error);
    return NextResponse.json(
      { error: "Internal webhook processing error." },
      { status: 500 }
    );
  }
}
