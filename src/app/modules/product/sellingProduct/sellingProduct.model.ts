import { Schema, model } from "mongoose";
import { ISellingProduct } from "./sellingProduct.interface";

const SellingProductSchema = new Schema<ISellingProduct>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    sellingPrice: {
      type: Number,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
    manufactureCost: {
      type: Number,
      required: true,
    },
    manufacturePurchase: {
      type: Schema.Types.ObjectId,
      ref: "Manufacture",
      default: null,
    },
    manufactureQuantity: {
      type: Number,
      default: 0,
    },
    discountPercentage: {
      type: Number,
      default: 0,
    },
    discountAmount: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const SellingProductModel = model<ISellingProduct>(
  "SellingProduct",
  SellingProductSchema
);
