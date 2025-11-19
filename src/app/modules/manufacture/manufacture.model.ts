import mongoose, { Schema, Model } from "mongoose";
import { IManufacture } from "./manufacture.interface";


const ManufactureSchema: Schema<IManufacture> = new Schema(
  {
    supplierId: {
      type: Schema.Types.ObjectId,
      ref: "Supplier",
      required: true,
    },
    name: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
    unit: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    branchId: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
    },
    notes: {
      type: String,
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

export const ManufactureModel: Model<IManufacture> =
  mongoose.models.Manufacture ||
  mongoose.model<IManufacture>("Manufacture", ManufactureSchema);
