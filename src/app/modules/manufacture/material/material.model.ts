import mongoose, { Schema, Model } from "mongoose"; 
import { IMaterial } from "./material.interface";


const MaterialSchema: Schema<IMaterial> = new Schema(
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

export const ManufactureMaterial: Model<IMaterial> =
  mongoose.models.ManufactureMaterial ||
  mongoose.model<IMaterial>("ManufactureMaterial", MaterialSchema);
