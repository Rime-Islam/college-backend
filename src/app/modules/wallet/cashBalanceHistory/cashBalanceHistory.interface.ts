import { Types } from "mongoose";
import { IUser } from "../../authentication/user/user.interface";

export interface ICashBalanceHistory {
  _id?: Types.ObjectId;

  previous_balance: number;
  add_remove_balance: number;
  balance_note: string;
  balance_type: "add" | "deduct";

  updated_by: Types.ObjectId | IUser | string;
  createdAt?: Date;
  updatedAt?: Date;
}
