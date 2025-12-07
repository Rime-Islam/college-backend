import { Types } from "mongoose";
import { ISupplier } from "../../supplier/supplier.interface";

export interface IPurchaseItem {
  material_id: Types.ObjectId;
  material_buying_price: number;
  material_quantity: number;
  remaining_quantity: number;
  return_ids?: Types.ObjectId[];
  expense_ids?: Types.ObjectId[];
}

export interface IPurchase {
  _id?: string;
  invoice_id?: Types.ObjectId;
  supplier_id: Types.ObjectId | ISupplier;
  purchase_note?: string;
  purchase_items: IPurchaseItem[];
  purchase_return?: Types.ObjectId[];
  purchase_expense?: Types.ObjectId[];
  createdAt?: Date;
  updatedAt?: Date;
}

interface purchaseItemPayload {
  material_id: Types.ObjectId;
  material_buying_price: number;
  material_quantity: number;
}
export interface IPurchasePayload {
  purchaseItem: purchaseItemPayload[];
  supplier_id: Types.ObjectId;
  material_quantity_alert: number;
  purchase_note?: string;
}


export interface IPurchasePayload {
  material_id: Types.ObjectId;
  supplier_id: Types.ObjectId;
  buying_price: number;
  purchase_quantity: number;
  expire_date?: Date;
  payment_by: "bank" | "cash";
}
