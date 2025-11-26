import mongoose, { Model, Schema } from "mongoose";
import { TLedgerPayload } from "./ledger.interface";

const ledgerSchema = new Schema<TLedgerPayload>(
  {
    ledger_title: { type: String, required: true, trim: true },

    ledger_category: { type: String, required: true, trim: true },

    ledger_debit_amount: { type: Number, default: 0, min: 0 },
    ledger_credit_amount: { type: Number, default: 0, min: 0 },

    payment_by: {
      type: String,
      enum: ["cash", "bank", null],
      default: null,
    },

    balance_after: { type: Number, default: 0 },

    ledger_notes: { type: String, trim: true, default: "" },

    created_by: { type: Schema.Types.ObjectId, ref: "user", required: true },
  },
  { timestamps: true }
);

export const Ledger: Model<TLedgerPayload> =
  mongoose.models.Ledger ||
  mongoose.model<TLedgerPayload>("ledger", ledgerSchema);
