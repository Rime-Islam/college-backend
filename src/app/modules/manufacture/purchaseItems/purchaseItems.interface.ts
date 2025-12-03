import { Types } from "mongoose";

export interface IPurchaseItem {
  _id: Types.ObjectId;
  material_id: Types.ObjectId;
  material_buying_price: number;
  material_quantity: number;
  remaining_quantity: number;
  return_ids?: Types.ObjectId[];
  expense_ids?: Types.ObjectId[];
}


interface purchaseItemPayload {
  material_id: Types.ObjectId;
  material_buying_price: number;
  material_quantity: number;
}


export interface IMaterialPurchasePayload {
  purchaseItem: purchaseItemPayload[];
  supplier_id: Types.ObjectId;
  purchase_note?: string;
}
