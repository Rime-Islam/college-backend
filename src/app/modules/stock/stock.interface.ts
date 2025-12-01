import { Types } from "mongoose";

export interface IStock {
  product_id: Types.ObjectId;
  product_manufacture_cost: number; // 410 // 240
  selling_price: number;  // 500  
  expiry_date?: Date;
  remaining_quantity: number;
  quantity: number; // product quantity // 5  //2 
  stock_manage_status: "active" | "inactive";
  created_by: Types.ObjectId;
  updated_by?: Types.ObjectId | null;
}


export interface IStockPayload {
  product_id?: Types.ObjectId;
  product_manufacture_cost?: number;
  selling_price?: number;
  total_amount?: number;
  stock_manage_status?: "pending" | "completed" | "cancel";
  updated_by?: Types.ObjectId;
}
