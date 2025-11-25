import { Types } from "mongoose";

export type IExpenseCategoryPayload = {
  expense_category_name: string;
};

export type IExpenseCategory = IExpenseCategoryPayload & {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};
