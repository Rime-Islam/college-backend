import { Types } from "mongoose";

export interface ISellingProduct {
  productId: Types.ObjectId;                
  sellingPrice: number;                
  quantity: number;
  manufactureCost: number;       
  manufacturePurchase?: Types.ObjectId | null;
  manufactureQuantity?: number; 
  discountPercentage?: number;
  discountAmount?: number;             
}