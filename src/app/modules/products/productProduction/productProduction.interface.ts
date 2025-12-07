import { Types } from "mongoose";

export interface IProductProduction {
  product_id: Types.ObjectId;
  product_buying_price: number;
  product_selling_price: number;
  product_quantity: number;
  remaining_quantity: number;
  expense_ids?: Types.ObjectId;
  return_ids?: Types.ObjectId;
}

export interface IProductProductionPayload {
  product_id: Types.ObjectId;
  product_buying_price: number;
  product_selling_price: number;
  product_quantity: number;
  product_quantity_alert?: number;
}
