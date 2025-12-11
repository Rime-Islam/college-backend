import { Types } from "mongoose";


export interface ReturnIds {
return_id: Types.ObjectId;
return_quantity: number;
}

export interface IReturnMaterials {
  _id?: Types.ObjectId;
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
  return_status: "pending" | "completed";
  return_materials: [
    {
      material_id: Types.ObjectId;
      return_purchase_id: Types.ObjectId;
      return_quantity: number;
      return_price: number;
    }
  ];
}

export interface IReturnMaterialsFilterOptions {
  searchTerm?: string;
  supplier_id?: Types.ObjectId;
  return_status?: "pending" | "completed";
  startDate?: string;
  endDate?: string;
}

export interface IReturnMaterialsUpdatePayload {
  return_note?: string;
  return_status?: "pending" | "completed";
}
