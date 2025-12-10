import { Schema, model } from "mongoose";
import { IProductPriceHistory } from "./productPriceHistory.interface";

const productPriceHistorySchema = new Schema<IProductPriceHistory>(
  {
    product_previous_price: { type: Number, required: true },
    product_updated_price: { type: Number, required: true },
    product_quantity: { type: Number, required: true },

    product_id: { type: Schema.Types.ObjectId, ref: "Product", required: true },

    price_update_updated_by: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export const ProductPriceHistoryModel = model<IProductPriceHistory>(
  "Product_price_history",
  productPriceHistorySchema
);
