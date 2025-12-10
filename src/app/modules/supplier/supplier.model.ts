import mongoose, { Schema } from "mongoose";
import { ISupplier } from "./supplier.interface";

export type ISupplierFilterOption = {
  searchTerm?: string;
};

const SupplierSchema = new Schema<ISupplier>(
  {
    supplier_name: {
      type: String,
      required: true,
      trim: true,
    },

    supplier_phone: {
      type: String,
      required: true,
      trim: true,
    },

    supplier_address: {
      type: String,
      default: "",
    },

    account_balance: {
      type: Number,
      default: 0,
    },
    supplier_status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    // branch_id: {
    //   type: Schema.Types.ObjectId,
    //   ref: "branch",
    // },
  },
  {
    timestamps: true,
  }
);

SupplierSchema.pre("validate", function (next) {
  if (this.isNew) {
    this.account_balance = 0;
  }
  next();
});

export const SupplierModel =
  mongoose.models.Supplier ||
  mongoose.model<ISupplier>("Supplier", SupplierSchema);
