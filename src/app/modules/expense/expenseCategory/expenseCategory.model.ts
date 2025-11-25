import mongoose, { Model, Schema } from "mongoose";
import { TExpenseCategoryPayload } from "./expenseCategory.interface";

const expenseCategorySchema: Schema<TExpenseCategoryPayload> = new Schema(
  {
    expense_category_name: { type: String, required: true, trim: true },
  },
  { timestamps: true }
);
export const ExpenseCategory: Model<TExpenseCategoryPayload> =
  mongoose.models.ExpenseCategory ||
  mongoose.model<TExpenseCategoryPayload>(
    "expense_category",
    expenseCategorySchema
  );
