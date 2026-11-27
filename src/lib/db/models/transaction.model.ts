import "server-only";
import mongoose, { Document, Model, Schema, Types } from "mongoose";
import { PaymentProvider, PaymentStatus } from "@/lib/payments/types";

export interface ITransaction {
  /** Internal unique reference (e.g. TXN-...) */
  transactionReference: string;
  /** Linked user account if authenticated */
  user?: Types.ObjectId;
  /** Payment gateway provider */
  provider: PaymentProvider;
  /** Provider reference (e.g. Paystack reference or Flutterwave flw_ref) */
  providerReference?: string;
  /** Provider numeric or string ID (e.g. Paystack id or Flutterwave id) */
  providerTransactionId?: string;
  /** Amount in standard currency units (e.g. 5000.00 for NGN, 25.50 for USD) */
  amount: number;
  /** ISO currency code in uppercase (e.g. NGN, USD, GHS) */
  currency: string;
  /** Transaction status lifecycle */
  status: PaymentStatus;
  /** Customer email */
  customerEmail: string;
  /** Customer display name */
  customerName?: string;
  /** Payment channel used (e.g. card, bank_transfer, ussd, mobile_money) */
  channel?: string;
  /** Arbitrary non-sensitive application metadata */
  metadata?: Record<string, unknown>;
  /** Timestamp when payment was authoritatively verified with the provider */
  verifiedAt?: Date;
  /** Timestamp when webhook notification was received */
  webhookReceivedAt?: Date;
  /** Error message if payment failed or was rejected */
  errorMessage?: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface ITransactionDocument extends ITransaction, Document {}

const TransactionSchema = new Schema<ITransactionDocument>(
  {
    transactionReference: {
      type: String,
      required: [true, "transactionReference is required"],
      unique: true,
      trim: true,
      index: true,
    },
    user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: false,
      index: true,
      sparse: true,
    },
    provider: {
      type: String,
      enum: ["paystack", "flutterwave"],
      required: [true, "provider is required"],
      index: true,
    },
    providerReference: {
      type: String,
      required: false,
      trim: true,
      sparse: true,
    },
    providerTransactionId: {
      type: String,
      required: false,
      trim: true,
      sparse: true,
    },
    amount: {
      type: Number,
      required: [true, "amount is required"],
      min: [0, "amount must be greater than or equal to 0"],
    },
    currency: {
      type: String,
      required: [true, "currency is required"],
      uppercase: true,
      trim: true,
    },
    status: {
      type: String,
      enum: [
        "pending",
        "processing",
        "successful",
        "failed",
        "cancelled",
        "abandoned",
      ],
      default: "pending",
      index: true,
    },
    customerEmail: {
      type: String,
      required: [true, "customerEmail is required"],
      lowercase: true,
      trim: true,
    },
    customerName: {
      type: String,
      required: false,
      trim: true,
    },
    channel: {
      type: String,
      required: false,
      trim: true,
    },
    metadata: {
      type: Schema.Types.Mixed,
      required: false,
    },
    verifiedAt: {
      type: Date,
      required: false,
    },
    webhookReceivedAt: {
      type: Date,
      required: false,
    },
    errorMessage: {
      type: String,
      required: false,
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Compound indexes for provider reconciliation and customer lookup
TransactionSchema.index({ provider: 1, providerReference: 1 }, { sparse: true });
TransactionSchema.index({ provider: 1, providerTransactionId: 1 }, { sparse: true });
TransactionSchema.index({ customerEmail: 1, createdAt: -1 });

export const Transaction: Model<ITransactionDocument> =
  mongoose.models.Transaction ||
  mongoose.model<ITransactionDocument>("Transaction", TransactionSchema);

export default Transaction;
