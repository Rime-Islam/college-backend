import { Types } from "mongoose";
import { IProduct } from "../products/product/product.interface";
import { IUser } from "../authentication/user/user.interface";

export interface IProductPriceHistory {
  _id?: Types.ObjectId;
  product_previous_price: number;
  product_updated_price: number;
  product_quantity: number;
  product_id: Types.ObjectId | IProduct | string;
  price_update_updated_by: Types.ObjectId | IUser | string;
  createdAt?: Date;
  updatedAt?: Date;
}
