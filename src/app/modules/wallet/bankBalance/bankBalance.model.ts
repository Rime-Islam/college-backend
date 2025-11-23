import mongoose, { Schema, Model } from "mongoose";
import { IBankBalance } from "./bankBalance.interface";

const BankBalanceSchema: Schema<IBankBalance> = new Schema(
  {
    accountName: {
      type: String,
      required: true,
    },
    accountNumber: {
      type: String,
      required: true,
    },
    bankName: {
      type: String,
      required: true,
    },
    bankBalance: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  { timestamps: true }
);

export const BankBalanceModel: Model<IBankBalance> =
  mongoose.models.BankBalance ||
  mongoose.model<IBankBalance>("BankBalance", BankBalanceSchema);
