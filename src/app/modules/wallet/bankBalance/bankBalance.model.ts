import mongoose, { Schema, Model } from "mongoose";
import { IBankBalance } from "./bankBalance.interface";

const BankBalanceSchema: Schema<IBankBalance> = new Schema(
  {
    account_name: {
      type: String,
      required: true,
    },
    account_number: {
      type: String,
      required: true,
    },
    bank_name: {
      type: String,
      required: true,
    },
    bank_status: {
      type: String,
      require: true,
      default: "active",
      enum: ["active", "inactive"],
    },
    bank_balance: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  { timestamps: true }
);

export const BankBalanceModel: Model<IBankBalance> =
  mongoose.models.BankBalance ||
  mongoose.model<IBankBalance>("bank_balance", BankBalanceSchema);
