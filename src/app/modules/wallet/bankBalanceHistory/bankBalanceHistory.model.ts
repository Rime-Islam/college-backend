import { Schema, model } from "mongoose";
import { IBankBalanceHistory } from "./bankBalanceHistory.interface";

const BankBalanceHistorySchema = new Schema<IBankBalanceHistory>(
  {
    bank_id: {
      type: Schema.Types.ObjectId,
      ref: "Bank_balance",
      required: true,
    },

    add_remove_balance: { type: Number, required: true },
    balance_type: { type: String, enum: ["add", "deduct"], required: true },

    previous_balance: { type: Number, required: true },

    balance_note: { type: String },

    updated_by: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  { timestamps: true }
);

export const BankBalanceHistoryModel =
  model<IBankBalanceHistory>("Bank_balance_history", BankBalanceHistorySchema);
