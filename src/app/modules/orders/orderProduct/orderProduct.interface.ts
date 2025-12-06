import { Types } from "mongoose";

export interface IOrderProducts {
  product_id: Types.ObjectId;
  product_buying_price: number;
  product_product_price: number;
  product_quantity: number;
  product_production_id: Types.ObjectId;
  return_quantity: number;
  return_price: number;
}
