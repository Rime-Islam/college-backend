import { Schema, model } from "mongoose";
import { IImage, IMaterialItems, IProduct } from "./product.interface";

const ImageSchema = new Schema<IImage>(
  {
    location: {
      type: String,
    },
    key: {
      type: String,
    },
  },
  { _id: false }
);

const MaterialItemSchema = new Schema<IMaterialItems>(
  {
    material_id: {
      type: Schema.Types.ObjectId,
      ref: "Material",
      required: true,
    },
    material_quantity: {
      type: Number,
      required: true,
    },
  },
  { _id: false }
);

const ProductSchema = new Schema<IProduct>(
  {
    product_name: {
      type: String,
      required: true,
      trim: true,
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    product_image: {
      type: ImageSchema,
      required: false,
    },
    product_price: {
      type: Number,
    },
    product_buying_price: {
      type: Number,
      default: 0,
    },
    product_quantity: {
      type: Number,
      default: 0,
    },
    product_quantity_alert: {
      type: Number,
      default: 0,
    },
    product_id: {
      type: String,
      unique: true,
      required: true,
      index: true
    },
    product_unit_name: {
      type: String,
      required: true,
    },
    product_materials: {
      type: [MaterialItemSchema],
      required: true,
    },
    category_id: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    product_barcode: {
      type: String,
    },
  },
  { timestamps: true }
);

export const Product = model<IProduct>("Product", ProductSchema);
