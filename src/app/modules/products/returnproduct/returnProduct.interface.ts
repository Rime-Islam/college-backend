import { Types } from "mongoose";

export interface IReturnProduct{
  product_id: Types.ObjectId;
  return_quantity: number;
  return_price: number;
}