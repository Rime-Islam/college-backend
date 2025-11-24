import { Types } from "mongoose";


export interface IBranch {
  name: string;
  phone: string; 
  staff?: Types.ObjectId[];          
}
