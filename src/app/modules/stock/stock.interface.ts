import { Types } from "mongoose";

export interface IStock {
  supplierId: Types.ObjectId;            
  productId: Types.ObjectId;               
  product_manufacture_cost: number; // total_manufacture_cost from product       
  selling_price: number;                
  total_amount: number;                    
  due_amount?: number;                    
  paid_amount?: number;                  
 // remaining_quantity: number;           
  stock_manage_status: "pending" | "completed" | "cancel";       
  created_by: Types.ObjectId;
  updated_by?: Types.ObjectId | null;            
}

export interface IStockPayload {
  supplierId?: Types.ObjectId;
  productId?: Types.ObjectId;
  product_manufacture_cost?: number;
  selling_price?: number;
  total_amount?: number;
  due_amount?: number;
  paid_amount?: number;
  stock_manage_status?: "pending" | "completed" | "cancel";
  updated_by?: Types.ObjectId;
}