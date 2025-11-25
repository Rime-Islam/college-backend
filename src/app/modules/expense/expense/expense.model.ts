import mongoose, { Model, Schema } from "mongoose";
import { TExpensePayload } from "./expense.interface";

const expenseSchema: Schema<TExpensePayload> = new Schema(
  {
    expense_title: { type: String, required: true, trim: true },

    expense_date: { type: Date, required: true },

    expense_category: {
      type: Schema.Types.ObjectId,
      ref: "expense_category",
      required: true,
    },

    expense_amount: { type: Number, required: true },

    expense_note: { type: String, trim: true },
  },
  { timestamps: true }
);

export const Expense: Model<TExpensePayload> =
  mongoose.models.Expense ||
  mongoose.model<TExpensePayload>("expense", expenseSchema);
