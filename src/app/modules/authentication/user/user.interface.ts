import { Types } from "mongoose";

export interface IUser {
  _id?: Types.ObjectId;
  user_name: string;
  user_phone: string;
  user_password: string;
  user_role: Types.ObjectId;
}
