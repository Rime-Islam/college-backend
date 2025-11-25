import mongoose, { Model, Schema } from "mongoose";
import { IExpenseCategoryPayload } from "./expenseCategory.interface";

const expenseCategorySchema: Schema<IExpenseCategoryPayload> = new Schema(
  {
    expense_category_name: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },
  },
  { timestamps: true }
);
export const ExpenseCategory: Model<IExpenseCategoryPayload> =
  mongoose.models.ExpenseCategory ||
  mongoose.model<IExpenseCategoryPayload>(
    "expense_category",
    expenseCategorySchema
  );
