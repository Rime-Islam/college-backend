import mongoose, { Schema, Document, Model } from "mongoose";
import { IImage, IProduct } from "./product.interface";

const ImageSchema = new Schema<IImage>(
  {
    location: {
      type: String,
      required: false,
    },
    key: {
      type: String,
      required: false,
    },
  },
  { _id: false }
);

const ProductSchema = new Schema<IProduct & Document>(
  {
    product_name: {
      type: String,
      required: true,
    },
    product_image: {
      type: ImageSchema,
      required: true,
    },
    unit_name: {
      type: String,
      required: true,
    },
    selling_price: {
      type: Number,
      required: true,
    },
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
    product_quantity: {
      type: Number,
      required: true,
    },
    discount_percentage: {
      type: Number,
    },
    discount_amount: {
      type: Number,
    },
  },
  {
    timestamps: true,
  }
);

export const Product: Model<IProduct & Document> =
  mongoose.models.Product || mongoose.model("product", ProductSchema);
