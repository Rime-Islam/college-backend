 
import { ObjectId } from "mongoose";
 

export interface ISupplier {
 
  _id: ObjectId;
  supplier_name: string;
  supplier_phone: string;
  supplier_address?: string;
  account_balance: number;
  supplier_status: "active" | "inactive";
  // branch_id?: Types.ObjectId;
}
export interface ISupplierPayload {
  supplier_name: string;
  supplier_phone: string;
  supplier_notes?: string;
  // branch_id: Types.ObjectId;
}
