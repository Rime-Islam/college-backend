import { Types } from "mongoose";

export interface IExpenseIds {
  expense_id: Types.ObjectId[];
  expense_quantity: number;
}

export interface IReturnIds {
  return_id: Types.ObjectId[];
  return_quantity: number;
}

export interface IProductProduction {
  product_id: Types.ObjectId;
  product_buying_price: number;
  product_selling_price: number;
  product_quantity: number;
  remaining_quantity: number;
  expense_ids?: IExpenseIds;
  return_ids?: IReturnIds;
}

export interface IProductProductionPayload {
  product_id: Types.ObjectId;
  product_buying_price: number;
  product_selling_price: number;
  product_quantity: number;
}
