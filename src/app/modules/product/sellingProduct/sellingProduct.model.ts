import { Schema, model } from "mongoose";
import { ISellingProduct } from "./sellingProduct.interface";

const SellingProductSchema = new Schema<ISellingProduct>(
  {
    product_id: {
      type: Schema.Types.ObjectId,
      ref: "product",
      required: true,
    },

    selling_price: {
      type: Number,
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
    },

    // ✔ FIXED: manufacture must be an ARRAY of objects
    manufacture: [
      {
        manufacture_cost: {
          type: Number,
          required: true,
        },
        manufacture_purchase: {
          type: Schema.Types.ObjectId,
          ref: "manufacture_purchase",
          default: null,
        },
        manufacture_quantity: {
          type: Number,
          default: 0,
        },
      },
    ],

    discount_percentage: {
      type: Number,
      default: 0,
    },

    discount_amount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const SellingProductModel = model<ISellingProduct>(
  "selling_product",
  SellingProductSchema
);
