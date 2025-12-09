import { model, Schema, Types } from "mongoose";
import { IProductProduction } from "./productProduction.interface";

export const ExpenseIdsSchema = new Schema(
  {
    expense_id: [
      {
        type: Types.ObjectId,
        ref: "Expense",
        required: true,
      },
    ],
    expense_quantity: {
      type: Number,
      required: true,
    },
  },
  { _id: false }
);

export const ReturnIdsSchema = new Schema(
  {
    return_id: [
      {
        type: Types.ObjectId,
        ref: "Return",
        required: true,
      },
    ],
    return_quantity: {
      type: Number,
      required: true,
    },
  },
  { _id: false }
);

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
    product_selling_price: {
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
    expense_ids: {
      type: ExpenseIdsSchema,
    },
    return_ids: {
      type: ReturnIdsSchema,
    },
  },
  {
    timestamps: true,
  }
);

export const ProductProduction = model<IProductProduction>(
  "product_production",
  ProductProductionSchema
);
