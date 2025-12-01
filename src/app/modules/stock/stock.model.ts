import { Schema, model } from "mongoose";
import { IStock } from "./stock.interface";

const StockSchema = new Schema<IStock>(
  {
    // supplier_id: {
    //   type: Schema.Types.ObjectId,
    //   ref: "supplier",
    //   required: true,
    // },

    product_id: {
      type: Schema.Types.ObjectId,
      ref: "product",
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

    // total_amount: {
    //   type: Number,
    //   required: true,
    // },

    // due_amount: {
    //   type: Number,
    //   default: 0,
    // },

    // paid_amount: {
    //   type: Number,
    //   default: 0,
    // },
    expiry_date: {
      type: Date,
    },

    quantity: {
      type: Number,
      default: 0,
    },
    remaining_quantity: {
      type: Number,
      default: 0,
    },

    stock_manage_status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },

    created_by: {
      type: Schema.Types.ObjectId,
      ref: "user",
      //   required: true,
    },

    updated_by: {
      type: Schema.Types.ObjectId,
      ref: "user",
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

export const Stock = model<IStock>("stock", StockSchema);
