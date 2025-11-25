import { ObjectId, Types } from "mongoose";
 

export interface ISupplier {
  _id?: ObjectId;
  supplier_name: string;
  supplier_phone: string;
  supplier_notes?: string;
  account_balance: number;
  account_type: "to_pay" | "to_receive"; 
  branch_id: Types.ObjectId;
}
export interface ISupplierPayload {
  supplier_name: string;
  supplier_phone: string;
  supplier_notes?: string;
  branch_id: Types.ObjectId;
}
