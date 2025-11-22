import { Types } from "mongoose";

export interface IManufacture {
  manufactureCost: number;       
  manufacturePurchase?: Types.ObjectId | null;
  manufactureQuantity?: number; 
}

export interface ISellingProduct {
  productId: Types.ObjectId;                
  sellingPrice: number;                
  quantity: number;
  manufacture: IManufacture [];
  discountPercentage?: number;
  discountAmount?: number;             
}