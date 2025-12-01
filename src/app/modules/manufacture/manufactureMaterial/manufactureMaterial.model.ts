import mongoose, { Schema, Model } from "mongoose";
import { IManufactureMaterial } from "./manufactureMaterial.interface";

const ManufactureMaterialSchema: Schema<IManufactureMaterial> = new Schema(
  {
    manufacture_material_name: {
      type: String,
      required: true,
      unique: true,
    },
    manufacture_material_unit: {
      type: String,
      required: true,
    },
    average_buying_price: {
      type: Number,
    },
    manufacture_material_quantity: {
      type: Number,
    },
  },
  { timestamps: true }
);

export const ManufactureMaterial: Model<IManufactureMaterial> =
  mongoose.models.ManufactureMaterial ||
  mongoose.model<IManufactureMaterial>(
    "manufacture_material",
    ManufactureMaterialSchema
  );
