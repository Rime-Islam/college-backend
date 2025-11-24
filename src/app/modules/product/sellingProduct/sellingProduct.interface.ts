import { Types } from "mongoose";

export interface IManufacture {
  manufacture_cost: number;       
  manufacture_purchase?: Types.ObjectId | null;
  manufacture_quantity?: number; 
}

export interface ISellingProduct {
  product_id: Types.ObjectId;                
  selling_price: number;                
  quantity: number;
  discount_percentage?: number;
  discount_amount?: number;             
  manufacture: IManufacture [];
}