import { ObjectId, Types } from "mongoose";

export interface IManufactureMaterial {
  name: string;
}

export interface ISupplier {
  _id?: ObjectId;
  name: string;
  phone: string;
  notes?: string;
  account_balance: number;
  account_type: "to_pay" | "to_receive";

  sold_materials?: IManufactureMaterial[] | Types.ObjectId[];

  branch_id: Types.ObjectId;
}
export interface ISupplierPayload {
  name: string;
  phone: string;
  notes?: string;
  branch_id: Types.ObjectId;
}
