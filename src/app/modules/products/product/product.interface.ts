import { Types } from "mongoose";

export interface IImage {
  location: string | undefined;
  key: string | undefined;
}

export interface IManufacture {
  manufacture_cost: number; 
  manufacture_purchase?: Types.ObjectId | null;
  manufacture_quantity?: number; 
}
export interface IProduct {
  product_name: string;
  status: "active" | "inactive"; 
  product_image?: IImage;
  selling_price?: number; 
  total_manufacture_cost: number; 
  product_quantity?: number; 
  product_quantity_alert?: number; 
  unit_name: string;
  product_barcode?: string;
  category_id: Types.ObjectId;
  manufacture?: {
    manufacture_products: IManufacture[];
  };
}

export interface IProductPayload {
  selling_price?: number; 
  product_quantity?: number;
  discount_percentage?: number;   
  discount_amount?: number;
  total_manufacture_cost: number; 
}