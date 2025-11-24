import { ObjectId, Types } from "mongoose";

export interface IManufactureMaterial {
  name: string;
}

export interface ISupplier {
  _id?: ObjectId;
  name: string;
  phone: string;
  notes?: string;
  accountBalance: number;
  accountType: "toPay" | "toReceive";

  soldMaterials?: IManufactureMaterial[] | Types.ObjectId[];

  branchId: Types.ObjectId;
}
export interface ISupplierPayload {
  name: string;
  phone: string;
  notes?: string;
  branchId: Types.ObjectId;
}
