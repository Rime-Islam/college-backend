import { Types } from "mongoose";
import { IUser } from "../../authentication/user/user.interface";
import { IBankBalance } from "../bankBalance/bankBalance.interface";

export interface IBankBalanceHistory {
  _id?: Types.ObjectId;

  bank_id: string | IBankBalance;
  previous_balance: number;
  add_remove_balance: number;
  balance_note: string;
  balance_type: "add" | "deduct";
  updated_by: Types.ObjectId | IUser | string;

  createdAt?: Date;
  updatedAt?: Date;
}
