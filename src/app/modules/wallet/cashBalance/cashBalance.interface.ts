import { Schema } from "mongoose";

export interface ICashBalance {
  _id?: Schema.Types.ObjectId;
  cashBalance: number;
  createdAt?: Date;
  updatedAt?: Date;
}
