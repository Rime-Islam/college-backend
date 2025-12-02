import { ObjectId, Types } from "mongoose";
 

export interface ISupplier {
  _id?: ObjectId;
  supplier_name: string;
  supplier_phone: string;
  supplier_address?: string;
  account_balance: number;
  // branch_id?: Types.ObjectId;
}
export interface ISupplierPayload {
  supplier_name: string;
  supplier_phone: string;
  supplier_notes?: string;
  // branch_id: Types.ObjectId;
}
