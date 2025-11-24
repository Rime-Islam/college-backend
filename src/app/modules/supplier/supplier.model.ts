import mongoose, { Schema } from "mongoose";
import { ISupplier } from "./supplier.interface";

export type ISupplierFilterOption = {
  search_term?: string;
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

    account_balance: {
      type: Number,
      default: 0,
    },

    account_type: {
      type: String,
      enum: ["to_pay", "to_receive"], // Allowed string values
      required: true,
    },
    
    sold_materials: [
      {
        type: Schema.Types.ObjectId,
        ref: "ManufacturePurchase",
      },
    ],
    branch_id: {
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
    this.account_balance = 0;
  }
  next();
});

export const SupplierModel =
  mongoose.models.Supplier ||
  mongoose.model<ISupplier>("Supplier", SupplierSchema);
