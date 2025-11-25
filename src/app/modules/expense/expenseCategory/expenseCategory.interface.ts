import { Types } from "mongoose";

export type TExpenseCategoryPayload = {
  expense_category_name: string;
};

export type TExpenseCategory = TExpenseCategoryPayload & {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};
