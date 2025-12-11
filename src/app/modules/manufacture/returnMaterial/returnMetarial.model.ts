import { Schema, model, Types } from "mongoose";

const ReturnIdsSchema = new Schema({
  return_id: {
    type: Schema.Types.ObjectId,
    ref: "Return_materials",
    required: true,
  },
  return_quantity: {
    type: Number,
    required: true,
    min: 0,
  },
}, { _id: false });

export const ReturnIdsModel = model("Return_ids", ReturnIdsSchema);

const ReturnMaterialsSchema = new Schema(
  {
    supplier_id: {
      type: Types.ObjectId,
      ref: "Supplier",
      required: true,
    },

    return_note: {
      type: String,
      default: "",
    },

    return_status: {
      type: String,
      enum: ["pending", "completed"],
      default: "pending",
    },

    return_materials: [
      {
        type: Types.ObjectId,
        ref: "Return_materials_items",
        required: true,
      },
    ],
  },
  { timestamps: true }
);

export const ReturnMaterials = model("Return_materials", ReturnMaterialsSchema);

const ReturnMaterialItemsSchema = new Schema({
  material_id: {
    type: Types.ObjectId,
    ref: "Material",
    required: true,
  },

  return_quantity: {
    type: Number,
    required: true,
  },

  return_price: {
    type: Number,
    required: true,
  },

  return_purchase_id: {
    type: Types.ObjectId,
    ref: "Purchase",
    required: true,
  },
});

export const ReturnMaterialsItems = model(
  "Return_materials_items",
  ReturnMaterialItemsSchema
);
