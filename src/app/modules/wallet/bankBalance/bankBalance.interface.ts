import { Schema } from "mongoose";

export interface IBankBalance {
  _id?: Schema.Types.ObjectId;

  accountName: string;
  accountNumber: string;
  bankName: string;
  bankBalance: number;

  createdAt?: Date;
  updatedAt?: Date;
}
