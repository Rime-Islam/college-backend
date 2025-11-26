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
    expense_note: { type: String, trim: true },

    expense_amount: { type: Number, required: true },

    damage_goods_quantity: { type: Number, default: 0 },

    expense_item_name: { type: String, trim: true },
    expense_item_id: {
      type: Schema.Types.ObjectId,
      refPath: "expense_item_type",
    },
    expense_item_type: {
      type: String,
      enum: ["stock", "manufacture_purchase"],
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
