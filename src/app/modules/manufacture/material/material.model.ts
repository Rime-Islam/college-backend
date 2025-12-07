import mongoose, { Schema, Model } from "mongoose";
import { IMaterial } from "./material.interface";

const MaterialSchema = new Schema<IMaterial>(
  {
    material_name: {
      type: String,
      required: true,
      trim: true,
    },

    material_status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },

    material_buying_price: {
      type: Number,
      default: 0,
    },

    material_quantity: {
      type: Number,
      default: 0,
    },

    material_quantity_alert: {
      type: Number,
      default: 0,
    },

    material_id: {
      type: String,
      required: true,
    },

    material_unit_name: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

export const Material: Model<IMaterial> =
  mongoose.models.Material ||
  mongoose.model<IMaterial>("material", MaterialSchema);
