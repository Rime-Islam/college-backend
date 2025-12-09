import { Types } from "mongoose";

export interface IReturnMaterials {
  supplier_id: Types.ObjectId;
  return_note?: string;
  return_status: "pending" | "completed";
  return_materials: IReturnMaterialItems[];
}

export interface IReturnMaterialItems {
  material_id: Types.ObjectId;
  return_quantity: number;
  return_price: number;
  return_purchase_id: Types.ObjectId;
}

export interface IReturnMaterialsPayload {
  supplier_id: Types.ObjectId;
  return_note?: string;
  return_materials: [
    {
      material_id: Types.ObjectId;
      return_purchase_id: Types.ObjectId;
      return_quantity: number;
      return_price: number;
    }
  ];
}
