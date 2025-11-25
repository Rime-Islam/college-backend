import { Types } from "mongoose";
import { IStock, IStockPayload } from "../../stock/stock.interface";
import {
  IExpenseCategory,
  IExpenseCategoryPayload,
} from "../expenseCategory/expenseCategory.interface";

export type IExpensePayload = {
  expense_title?: string;
  expense_date: Date;
  expense_category: Types.ObjectId | IExpenseCategory | IExpenseCategoryPayload;
  expense_amount: number;
  expense_note?: string;
  damage_goods_quantity?: number;
  expense_product_name?: string;
  expense_stock_id?: Types.ObjectId | IStock | IStockPayload;
  created_by: Types.ObjectId;
};

export type IExpense = IExpensePayload & {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};
