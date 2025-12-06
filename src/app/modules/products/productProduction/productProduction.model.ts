import { model, Schema, Types } from "mongoose";
import { IProductProduction } from "./productProduction.interface";

const ProductProductionSchema = new Schema<IProductProduction>(
  {
    product_id: {
      type: Schema.Types.ObjectId,
      ref: "product",
      required: true,
    },
    product_buying_price: {
      type: Number,
      required: true,
      min: 0,
    },
    product_product_price: {
      type: Number,
      required: true,
      min: 0,
    },
    product_quantity: {
      type: Number,
      required: true,
      min: 0,
    },
    remaining_quantity: {
      type: Number,
      required: true,
      min: 0,
    },
    expense_ids: [
      {
        type: Types.ObjectId,
        ref: "expense",
      },
    ],
    return_ids: [
      {
        type: Types.ObjectId,
        ref: "return_product",
      },
    ],
  },
  {
    timestamps: true,
  }
);

export const ProductProduction = model<IProductProduction>(
  "product_production",
  ProductProductionSchema
);
