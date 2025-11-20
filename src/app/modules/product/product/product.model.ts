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
    name: {
      type: String,
      required: true,
    },
    image: {
      type: ImageSchema,
      required: true,
    },
    unitName: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Product: Model<IProduct & Document> =
  mongoose.models.Product || mongoose.model("Product", ProductSchema);
