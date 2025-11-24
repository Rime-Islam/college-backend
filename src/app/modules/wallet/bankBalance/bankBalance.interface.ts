import { Schema } from "mongoose";

export interface IBankBalance {
  _id?: Schema.Types.ObjectId;

  account_name: string;
  account_number: string;
  bank_name: string;
  bank_balance: number;

  createdAt?: Date;
  updatedAt?: Date;
}
