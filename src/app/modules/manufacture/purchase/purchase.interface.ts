import { Types } from "mongoose";
import { IMaterial } from "../material/material.interface";
import { ISupplier } from "../../supplier/supplier.interface";

export interface IPurchase {
  _id?: string;

  materialId: Types.ObjectId | IMaterial;
  supplierId: Types.ObjectId | ISupplier;

  buyingPrice: number;
  quantity: number;
  expireDate?: Date;

  createdAt?: Date;
  updatedAt?: Date;
}

export interface IPurchasePayload {
  materialId: Types.ObjectId;
  supplierId: Types.ObjectId;

  buyingPrice: number;
  quantity: number;
  expireDate?: Date;
}
