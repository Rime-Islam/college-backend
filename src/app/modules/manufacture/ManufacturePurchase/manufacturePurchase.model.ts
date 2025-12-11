import mongoose, { Schema, Model, Types } from "mongoose";
import { IPurchase } from "./manufacturePurchase.interface";
import {
  ExpenseIdsSchema,
} from "../../products/productProduction/productProduction.model";

const PurchaseItemSchema = new Schema(
  {
    material_id: {
      type: Schema.Types.ObjectId,
      ref: "Material",
      required: true,
    },
    material_buying_price: {
      type: Number,
      required: true,
    },
    material_quantity: {
      type: Number,
      required: true,
    },
    remaining_quantity: {
      type: Number,
      required: true,
    },
    expense_ids: {
      type: ExpenseIdsSchema,
    },
    return_ids:[
      {
        type: Schema.Types.ObjectId,
        ref: "Return_ids", 
      },
    ],
  },
  { _id: false }
);

const PurchaseSchema: Schema<IPurchase> = new Schema(
  {
    purchase_items: {
      type: [PurchaseItemSchema],
      required: true,
    },
    supplier_id: {
      type: Types.ObjectId,
      ref: "Supplier",
      required: true,
    },
    invoice_id: {
      type: String,
      required: true,
    },
    purchase_note: { type: String },
    purchase_return: [
      {
        type: Types.ObjectId,
        ref: "Purchase_return",
      },
    ],
    purchase_expense: [
      {
        type: Types.ObjectId,
        ref: "Expense",
      },
    ],
  },
  { timestamps: true }
);

export const Purchase: Model<IPurchase> =
  mongoose.models.Purchase ||
  mongoose.model<IPurchase>("Purchase", PurchaseSchema);
