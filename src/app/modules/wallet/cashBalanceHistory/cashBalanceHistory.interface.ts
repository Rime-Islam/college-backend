import { Types } from "mongoose";
import { IUser } from "../../authentication/user/user.interface";

export interface ICashBalanceUpdateHistory {
  _id?: Types.ObjectId;

  previous_balance: number;
  new_balance: number;
  cash_balance_note: string;

  cash_updated_by: Types.ObjectId | IUser | string;
  createdAt?: Date;
  updatedAt?: Date;
}
