import mongoose, { Model, Schema } from "mongoose";
import { IExpensePayload } from "./expense.interface";

const expenseSchema: Schema<IExpensePayload> = new Schema(
  {
    expense_title: { type: String, trim: true },

    expense_date: { type: Date, required: true },

    expense_category: {
      type: Schema.Types.ObjectId,
      ref: "expense_category",
      required: true,
    },

    expense_amount: { type: Number, required: true },

    expense_note: { type: String, trim: true },
    damage_goods_quantity: { type: Number, default: 0 },
    expense_product_name: { type: String, trim: true },
    expense_stock_id: {
      type: Schema.Types.ObjectId,
      ref: "stock",
    },
    created_by: {
      type: Schema.Types.ObjectId,
      ref: "user",
      required: true,
    },
  },
  { timestamps: true }
);

export const Expense: Model<IExpensePayload> =
  mongoose.models.Expense ||
  mongoose.model<IExpensePayload>("expense", expenseSchema);
