import { Schema, model } from "mongoose";
import { IStock } from "./stock.interface";

const StockSchema = new Schema<IStock>(
  {
    supplierId: {
      type: Schema.Types.ObjectId,
      ref: "Supplier",
      required: true,
    },

    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    product_manufacture_cost: {
      type: Number,
      required: true,
    },

    selling_price: {
      type: Number,
      required: true,
    },

    total_amount: {
      type: Number,
      required: true,
    },

    due_amount: {
      type: Number,
      default: 0,
    },

    paid_amount: {
      type: Number,
      default: 0,
    },

    // remaining_quantity: {
    //   type: Number,
    //   default: 0,
    // },

    stock_manage_status: {
      type: String,
      enum: ["pending", "completed", "cancel"],
      default: "pending",
    },

    created_by: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    updated_by: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

export const Stock = model<IStock>("Stock", StockSchema);
