import { Types } from "mongoose";
import { ISupplier } from "../../supplier/supplier.interface";
import { IPurchaseItem } from "../purchaseItems/purchaseItems.interface";

export interface IManufacturePurchase {
  _id?: string;
  purchase_items: IPurchaseItem[]; 
  supplier_id: Types.ObjectId | ISupplier; 
  invoice_id?: Types.ObjectId; 
  purchase_note?: string; 
  purchase_return?: Types.ObjectId[]; 
  purchase_expense?: Types.ObjectId[];
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IManufacturePurchasePayload {
  material_id: Types.ObjectId;
  supplier_id: Types.ObjectId;
  buying_price: number;
  manufacture_purchase_quantity: number;
  expire_date?: Date;
  payment_by: "bank" | "cash";
}
  // 
  // note?: string;
  // balance_type?: 'credit' | 'debit';
  // bank_id?: Types.ObjectId;