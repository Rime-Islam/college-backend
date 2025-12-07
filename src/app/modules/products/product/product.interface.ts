import { Types } from "mongoose";

export interface IImage {
  location: string | undefined;
  key: string | undefined;
}

export interface IMaterialItems {
  material_id: Types.ObjectId;
  material_quantity: number;
}

export interface IProduct {
  product_name: string;
  status: "active" | "inactive";
  product_image?: IImage;
  product_price?: number;
  product_buying_price?: number;
  product_quantity?: number;
  product_quantity_alert?: number;
  product_id: string;
  product_unit_name: string;
  product_materials: IMaterialItems[];
  category_id: Types.ObjectId;
  product_barcode?: string;
}


