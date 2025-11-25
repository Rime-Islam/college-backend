import { Types } from "mongoose";

export type TExpensePayload = {
  expense_title?: string;
  expense_date: Date;
  expense_category: Types.ObjectId;
  expense_amount: number;
  expense_note?: string;

  createdBy?: Types.ObjectId;
};

export type TExpense = TExpensePayload & {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};
