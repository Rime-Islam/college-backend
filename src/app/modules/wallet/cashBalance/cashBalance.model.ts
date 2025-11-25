import mongoose, { Schema, Model } from "mongoose";
import { ICashBalance } from "./cashBalance.interface";

const CashBalanceSchema: Schema<ICashBalance> = new Schema(
  {
    cash_balance: {
      type: Number,
      required: true,
      default:0
    },
  },
  { timestamps: true }
);

export const CashBalanceModel: Model<ICashBalance> =
  mongoose.models.CashBalance ||
  mongoose.model<ICashBalance>("cash_balance", CashBalanceSchema);
