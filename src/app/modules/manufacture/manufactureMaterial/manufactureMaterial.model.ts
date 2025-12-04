import mongoose, { Schema, Model } from "mongoose";
import { IManufactureMaterial } from "./manufactureMaterial.interface";

const ManufactureMaterialSchema = new Schema<IManufactureMaterial>(
  {
    manufacture_material_name: {
      type: String,
      required: true,
      trim: true,
    },

    material_status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },

    average_buying_price: {
      type: Number,
      default: 0,
    },

    manufacture_material_quantity: {
      type: Number,
      default: 0,
    },

    material_quantity_alert: {
      type: Number,
      default: 0,
    },

    manufacture_material_unit: {
      type: String,
      required: true,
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
