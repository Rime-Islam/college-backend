import { Schema } from "mongoose";

export interface ICashBalanceHistoryPayloadForICash  {
  add_remove_balance: number;
  balance_note: string;
  balance_type: "add" | "deduct";
  updated_by: string;

}

export interface ICashBalance {
  _id?: Schema.Types.ObjectId;
  cash_balance: number;
  createdAt?: Date;
  updatedAt?: Date;
}
