import "server-only";
import mongoose, { Document, Model, Schema, Types } from "mongoose";

export interface ISession {
  userId: Types.ObjectId;
  tokenHash: string;
  expiresAt: Date;
  createdAt: Date;
}

export interface ISessionDocument extends ISession, Document {}

const SessionSchema = new Schema<ISessionDocument>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: [true, "userId is required"],
      index: true,
    },
    tokenHash: {
      type: String,
      required: [true, "tokenHash is required"],
      unique: true,
      index: true,
    },
    expiresAt: {
      type: Date,
      required: [true, "expiresAt is required"],
      // MongoDB TTL index automatically removes documents after expiresAt
      expires: 0,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    // Disable automatic updatedAt since sessions are immutable
    timestamps: false,
  }
);

export const Session: Model<ISessionDocument> =
  mongoose.models.Session ||
  mongoose.model<ISessionDocument>("Session", SessionSchema);

export default Session;
