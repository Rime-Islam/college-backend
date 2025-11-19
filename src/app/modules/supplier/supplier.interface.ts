import { Types } from "mongoose";

export interface IMaterial {
  name: string;
}

export interface ISupplier {
  name: string;
  phone: string;
  notes?: string;
  wallet?: number;
  materials: IMaterial[]; 
  branchId: Types.ObjectId;
}
