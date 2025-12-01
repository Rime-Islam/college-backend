import { Types } from "mongoose";
import { IManufactureMaterial } from "../manufactureMaterial/manufactureMaterial.interface";
import { ISupplier } from "../../supplier/supplier.interface";

export interface IManufacturePurchase {
  _id?: string;

  material_id: Types.ObjectId | IManufactureMaterial; // a  
  supplier_id: Types.ObjectId | ISupplier; 

  buying_price: number; // 50  //60 
  manufacture_purchase_quantity: number;
  remaining_quantity: number;  // 0
  expire_date?: Date;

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