import { Types } from "mongoose";

export interface IStock {           
  product_id: Types.ObjectId;               
  product_manufacture_cost: number; // total_manufacture_cost from product       
  selling_price: number;                
//   total_amount: number;                    
  // due_amount?: number;                    
  // paid_amount?: number;   
  expiry_date?: Date               
  quantity: number;    // product quantity       
  stock_manage_status: "active" | "inactive";       
  created_by: Types.ObjectId;
  updated_by?: Types.ObjectId | null;            
}

export interface IStockPayload {
  // supplier_id?: Types.ObjectId;
  product_id?: Types.ObjectId;
  product_manufacture_cost?: number;
  selling_price?: number;
  total_amount?: number;
  // due_amount?: number;
  // paid_amount?: number;
  stock_manage_status?: "pending" | "completed" | "cancel";
  updated_by?: Types.ObjectId;
}