import { Types } from "mongoose";


export interface IBranch {
  name: string;
  phone: string;
  manager?: Types.ObjectId;  
  staff?: Types.ObjectId[];          
}
