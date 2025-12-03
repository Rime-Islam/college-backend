import { Schema, model } from "mongoose";
import { IPurchaseItem } from "./purchaseItems.interface";

const PurchaseItemSchema = new Schema<IPurchaseItem>(
  {
    material_id: {
      type: Schema.Types.ObjectId,
      ref: "manufacture_material",
      required: true
    },

    material_buying_price: {
      type: Number,
      required: true
    },

    material_quantity: {
      type: Number,
      required: true
    },

    remaining_quantity: {
      type: Number,
      required: true
    },

    return_ids: [
      {
        type: Schema.Types.ObjectId,
        ref: "MaterialReturn"
      }
    ],

    expense_ids: [
      {
        type: Schema.Types.ObjectId,
        ref: "Expense"
      }
    ]
  },
  {
    timestamps: true
  }
);

export const PurchaseItem = model<IPurchaseItem>(
  "purchase_item",
  PurchaseItemSchema
);
