import mongoose, { Schema, Document, Model } from "mongoose";
import { IImage, IManufacture, IProduct } from "./product.interface";

const ImageSchema = new Schema<IImage>(
  {
    location: { type: String },
    key: { type: String },
  },
  { _id: false }
);

const ManufactureSchema = new Schema<IManufacture>(
  {
    manufacture_cost: { type: Number, required: true },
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
  { _id: false }
);

const ProductSchema = new Schema<IProduct & Document>(
  {
    product_name: { type: String, required: true },

    product_image: ImageSchema,

    unit_name: { type: String, required: true },

    selling_price: { type: Number },

    product_quantity: { type: Number },

    discount_percentage: { type: Number },

    discount_amount: { type: Number },
    manufacture: {
      total_manufacture_cost: { type: Number, default: 0 },
      manufacture_products: [ManufactureSchema],
    },
  },
  { timestamps: true }
);

export const Product: Model<IProduct & Document> =
  mongoose.models.Product || mongoose.model("product", ProductSchema);
