import { ObjectId, Types } from "mongoose";

export interface IMaterial {
  name: string;
}

export interface ISupplier {
  _id?: ObjectId;
  name: string;
  phone: string;
  notes?: string;
  wallet?: number;
  materials?: IMaterial[] | Types.ObjectId[];
  branchId: Types.ObjectId;
}
export interface ISupplierPayload {
  name: string;
  phone: string;
  notes?: string;
  branchId: Types.ObjectId;
}