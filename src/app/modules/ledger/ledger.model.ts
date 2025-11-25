import mongoose, { Model, Schema } from "mongoose";
import { TLedgerPayload } from "./ledger.interface";

const ledgerSchema: Schema<TLedgerPayload> = new Schema(
  {
    ledger_title: { type: String, required: true, trim: true },

    ledger_category: { type: String, required: true },

    ledger_debit_amount: { type: Number, default: 0 },

    ledger_credit_amount: { type: Number, default: 0 },
    payment_by: {
      type: String,
      enum: ["cash", "bank"],
      default: null,
    },

    balance_after: { type: Number, default: 0 },

    ledger_notes: { type: String, trim: true },

    created_by: { type: Schema.Types.ObjectId, ref: "user" },
  },
  { timestamps: true }
);

export const Ledger: Model<TLedgerPayload> =
  mongoose.models.Ledger ||
  mongoose.model<TLedgerPayload>("ledger", ledgerSchema);
