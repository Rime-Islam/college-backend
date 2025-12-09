import { Types } from "mongoose";

export type IExpenseCategoryPayload = {
  expense_category_name: string;
  expense_category_status:"active"|"inactive"
};

export type IExpenseCategory = IExpenseCategoryPayload & {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};
