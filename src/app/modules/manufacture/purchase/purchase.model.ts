import mongoose, { Schema, Model, Types } from "mongoose";
import { IPurchase } from "./purchase.interface";

const PurchaseItemSchema = new Schema(
  {
    material_id: {
      type: Schema.Types.ObjectId,
      ref: "material",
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
    return_ids: [
      {
        type: Schema.Types.ObjectId,
        ref: "purchase_return",
      },
    ],
    expense_ids: [
      {
        type: Schema.Types.ObjectId,
        ref: "purchase_expense",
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
      ref: "supplier",
      required: true,
    },
    invoice_id: {
      type: Types.ObjectId,
      ref: "invoice",
    },
    purchase_note: { type: String },
    purchase_return: [
      {
        type: Types.ObjectId,
        ref: "purchase_return",
      },
    ],
    purchase_expense: [
      {
        type: Types.ObjectId,
        ref: "expense",
      },
    ],
  },
  { timestamps: true }
);

export const Purchase: Model<IPurchase> =
  mongoose.models.Purchase ||
  mongoose.model<IPurchase>("purchase", PurchaseSchema);
