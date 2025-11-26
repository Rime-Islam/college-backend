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
  product_image?: IImage;
  unit_name: string;
  selling_price?: number;
  product_quantity?: number;
  discount_percentage?: number;
  status: "active" | "inactive";     
  discount_amount?: number;
  total_manufacture_cost: number;
  manufacture?: {
    manufacture_products: IManufacture[];
  };
}
