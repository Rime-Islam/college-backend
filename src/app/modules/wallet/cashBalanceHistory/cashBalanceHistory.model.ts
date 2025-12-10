import { Schema, model } from "mongoose";
import { ICashBalanceHistory } from "./cashBalanceHistory.interface";

const cashBalanceHistorySchema = new Schema<ICashBalanceHistory>(
  {
    previous_balance: { type: Number, required: true },
    add_remove_balance: { type: Number, required: true },
    balance_note: { type: String, required: true, trim: true },
    balance_type: { type: String, enum: ["add", "deduct"], required: true },

    updated_by: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export const CashBalanceHistoryModel = model<ICashBalanceHistory>(
  "Cash_balance_history",
  cashBalanceHistorySchema
);
