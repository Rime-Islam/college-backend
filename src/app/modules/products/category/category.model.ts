import { Schema, model } from "mongoose";
import { ICategory } from "./category.interface";

const CategorySchema = new Schema<ICategory>(
  {
    category_name: {
      type: String,
      required: true,
      trim: true,
    },
    category_status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
  },
  {
    timestamps: true,
  }
);

export const CategoryModel = model<ICategory>("category", CategorySchema);