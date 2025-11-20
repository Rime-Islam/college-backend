import mongoose, { Schema } from "mongoose";
import { ISupplier } from "./supplier.interface";

export type ISupplierFilterOption = {
  searchTerm?: string;
};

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

    materials: [
      {
        type: Schema.Types.ObjectId,
        ref: "Material",
      },
    ],

    branchId: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const SupplierModel =
  mongoose.models.Supplier ||
  mongoose.model<ISupplier>("Supplier", SupplierSchema);
