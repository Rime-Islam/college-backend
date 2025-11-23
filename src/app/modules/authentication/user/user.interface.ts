import { Types } from "mongoose";

export interface IUser {
  _id?: Types.ObjectId;
  userName: string;
  userPhone: string;
  userPassword: string;
  userRole: Types.ObjectId;
}
