import { Types } from "mongoose";
import { ISupplier } from "../../supplier/supplier.interface";
import { ReturnIds } from "../returnMaterial/returnMaterial.interface";
import { IExpenseIds } from "../../products/productProduction/productProduction.interface";

export interface IPurchaseItem {
  material_id: Types.ObjectId;
  material_buying_price: number;
  material_quantity: number;
  remaining_quantity: number;
  expense_ids?: IExpenseIds[];
  return_ids?: ReturnIds[];
}

export interface IPurchase {
  _id?: string;
  invoice_id: string;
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
  material_quantity_alert: number;
}
export interface IPurchasePayload {
  purchaseItem: purchaseItemPayload[];
  supplier_id: Types.ObjectId;
  purchase_note?: string;
}

export interface IPurchasePayload {
  material_id: Types.ObjectId;
  invoice_id?: string;
  supplier_id: Types.ObjectId;
  buying_price: number;
  purchase_quantity: number;
  expire_date?: Date;
  payment_by: "bank" | "cash";
}
