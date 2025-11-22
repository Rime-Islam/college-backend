import { Types } from "mongoose";
import { IManufactureMaterial } from "../manufactureMaterial/manufactureMaterial.interface";
import { ISupplier } from "../../supplier/supplier.interface";

export interface IManufacturePurchase {
  _id?: string;

  materialId: Types.ObjectId | IManufactureMaterial;
  supplierId: Types.ObjectId | ISupplier;

  buyingPrice: number;
  quantity: number;
  expireDate?: Date;

  createdAt?: Date;
  updatedAt?: Date;
}

export interface IManufacturePurchasePayload {
  materialId: Types.ObjectId;
  supplierId: Types.ObjectId;

  buyingPrice: number;
  quantity: number;
  expireDate?: Date;
}
