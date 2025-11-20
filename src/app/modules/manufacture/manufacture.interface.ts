import { Types } from "mongoose";

export interface IManufacture {
  supplierId?: Types.ObjectId
  name: string;
  quantity: number;
  unit: string;
  price: number;
  branchId?: Types.ObjectId;
  notes?: string;
  createdAt?: Date;
}