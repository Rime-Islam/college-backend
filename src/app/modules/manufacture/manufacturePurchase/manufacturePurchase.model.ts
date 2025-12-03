import mongoose, { Schema, Model, Types } from "mongoose";
import { IManufacturePurchase } from "./manufacturePurchase.interface";

const ManufacturePurchaseSchema: Schema<IManufacturePurchase> = new Schema(
  {
    purchase_items: [{
        type: Types.ObjectId,
        ref: "purchase_item", 
        required: true,
    }],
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


export const ManufacturePurchase: Model<IManufacturePurchase> =
  mongoose.models.ManufacturePurchase ||
  mongoose.model<IManufacturePurchase>("manufacture_purchase", ManufacturePurchaseSchema);
