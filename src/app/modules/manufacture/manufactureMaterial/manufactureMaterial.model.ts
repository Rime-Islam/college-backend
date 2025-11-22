import mongoose, { Schema, Model } from "mongoose"; 
import { IManufactureMaterial } from "./manufactureMaterial.interface";


const ManufactureMaterialSchema: Schema<IManufactureMaterial> = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    unit: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

export const ManufactureMaterial: Model<IManufactureMaterial> =
  mongoose.models.ManufactureMaterial ||
  mongoose.model<IManufactureMaterial>("ManufactureMaterial", ManufactureMaterialSchema);
