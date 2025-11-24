import { Schema } from "mongoose";

export interface ICashBalance {
  _id?: Schema.Types.ObjectId;
  cash_balance: number;
  createdAt?: Date;
  updatedAt?: Date;
}
