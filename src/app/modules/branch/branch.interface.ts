import { Types } from "mongoose";

export interface IStaff {
  name: string;
  role: string;
  phone?: string;
}

export interface IBranch {
  name: string;
  phone: string;
  manager: Types.ObjectId;  
  staff: IStaff[];          
}
