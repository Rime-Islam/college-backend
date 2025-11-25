import { Types } from "mongoose";


export interface IBranch {
  branch_name: string;
  branch_phone: string; 
  branch_staffs?: Types.ObjectId[];          
}
