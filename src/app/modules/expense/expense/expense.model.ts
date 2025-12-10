import mongoose, { Schema, Model } from "mongoose";
import type { IExpense } from "./expense.interface";
import { IImage } from "../../products/product/product.interface";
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

const expenseSchema = new Schema<IExpense>(
  {
    // BASIC FIELDS
    expense_title: { type: String, trim: true, required: true },

    expense_amount: { type: Number, required: true },

    expense_date: { type: Date, required: true },

    expense_note: { type: String, trim: true },

    expense_voucher: ImageSchema,

    // CATEGORY
    expense_category_id: {
      type: Schema.Types.ObjectId,
      ref: "expense_category",
    },

    // SUPPLIER
    expense_supplier_id: {
      type: Schema.Types.ObjectId,
      ref: "supplier",
    },

    // PRODUCT EXPENSE
    expense_product_id: {
      type: Schema.Types.ObjectId,
      ref: "product",
    },

    expense_product_quantity: { type: Number },

    // PRODUCT PRODUCTION EXPENSE
    expense_product_production_id: {
      type: Schema.Types.ObjectId,
      ref: "product_production",
    },

    // MATERIAL EXPENSE
    expense_material_id: {
      type: Schema.Types.ObjectId,
      ref: "material",
    },

    expense_material_quantity: { type: Number },

    expense_material_purchase_id: {
      type: Schema.Types.ObjectId,
      ref: "manufacture_purchase",
    },

    // CUSTOMER EXPENSE
    expense_customer_id: {
      type: Schema.Types.ObjectId,
      ref: "customer",
    },

    // BANK / PAYMENT METHOD
    bank_id: {
      type: Schema.Types.ObjectId,
      ref: "bank_balance",
    },

    payment_method: {
      type: String,
      enum: ["cash", "bank"],
    },

    // CREATED BY USER
    created_by: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
  },
  { timestamps: true }
);

// EXPORT MODEL
export const Expense: Model<IExpense> =
  mongoose.models.expense || mongoose.model<IExpense>("expense", expenseSchema);
