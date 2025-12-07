import { model, Schema } from "mongoose";
import { IOrderProducts } from "./orderProduct.interface";

const OrderProductsSchema = new Schema<IOrderProducts>(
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

    product_production_id: {
      type: Schema.Types.ObjectId,
      ref: "product_production",
      required: true,
    },

    return_quantity: {
      type: Number,
      required: true,
      min: 0,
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

export const OrderProducts = model<IOrderProducts>(
  "order_products",
  OrderProductsSchema
);
