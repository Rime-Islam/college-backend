import { Schema, model } from "mongoose";
import { ICashBalanceHistory } from "./cashBalanceHistory.interface";

const cashBalanceHistorySchema = new Schema<ICashBalanceHistory>(
  {
    previous_balance: { type: Number, required: true },
    new_balance: { type: Number, required: true },
    cash_balance_note: { type: String, required: true, trim: true },

    cash_updated_by: {
      type: Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export const CashBalanceHistoryModel = model<ICashBalanceHistory>(
  "cash_balance_history",
  cashBalanceHistorySchema
);
