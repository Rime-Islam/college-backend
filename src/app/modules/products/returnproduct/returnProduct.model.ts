import { Schema, model, Types } from "mongoose";

export interface IReturnProduct {
  product_id: Types.ObjectId;
  return_quantity: number;
  return_price: number;
}

const ReturnProductSchema = new Schema<IReturnProduct>(
  {
    product_id: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    return_quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    return_price: {
      type: Number,
      required: true,
      min: 0,
    },
  },
  {
    timestamps: true,
  }
);

export const ReturnProduct = model<IReturnProduct>(
  "Return_product",
  ReturnProductSchema
);
