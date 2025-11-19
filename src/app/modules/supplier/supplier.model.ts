import mongoose, { Schema } from "mongoose";
import { IMaterial, ISupplier } from "./supplier.interface";

export type ISupplierFilterOption = {
  searchTerm?: string;
};

const MaterialSchema = new Schema<IMaterial>({
  name: {
    type: String,
    required: true,
    trim: true,
  },
});

const SupplierSchema = new Schema<ISupplier>(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      required: true,
      trim: true,
    },

    notes: {
      type: String,
      default: "",
    },

    wallet: {
      type: Number,
      default: 0,
    },

    materials: {
      type: [MaterialSchema],
      default: [],
    },

    branchId: {
      
      // type: Schema.Types.ObjectId,
      // ref: "Branch",
      // required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const SupplierModel =
  mongoose.models.Supplier ||
  mongoose.model<ISupplier>("Supplier", SupplierSchema);
