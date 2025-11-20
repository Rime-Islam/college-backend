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
    soldMaterials: [
      {
        type: Schema.Types.ObjectId,
        ref: "ManufacturePurchase",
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

SupplierSchema.pre("validate", function (next) {
  if (this.isNew) {
    this.wallet = 0;
  }
  next();
});

export const SupplierModel =
  mongoose.models.Supplier ||
  mongoose.model<ISupplier>("Supplier", SupplierSchema);
