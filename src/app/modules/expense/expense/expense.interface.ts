import { Types } from "mongoose";
import { IStock, IStockPayload } from "../../stock/stock.interface";
import {
  IExpenseCategory,
  IExpenseCategoryPayload,
} from "../expenseCategory/expenseCategory.interface";
import {
  IManufactureMaterial,
  IManufactureMaterialPayload,
} from "../../manufacture/manufactureMaterial/manufactureMaterial.interface";

export type IExpensePayload = {
  expense_title?: string;
  expense_date: Date;
  expense_category: Types.ObjectId | IExpenseCategory | IExpenseCategoryPayload;
  expense_amount: number;
  expense_note?: string;
  damage_goods_quantity?: number;
  expense_item_name?: string;
  expense_item_type?: "stock" | "manufacture_purchase";
  expense_item_id?:
    | Types.ObjectId
    | IStock
    | IStockPayload
    | IManufactureMaterialPayload
    | IManufactureMaterial;
  created_by: Types.ObjectId;
};

export type IExpenseUpdatePayload = {
  expense_title?: string;
  expense_note?: string;

  damage_goods_quantity?: number;

  expense_amount: number;
  expense_item_id?:
    | Types.ObjectId
    | IStock
    | IStockPayload
    | IManufactureMaterialPayload
    | IManufactureMaterial;
};

export type IExpense = IExpensePayload & {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};


export type TExpenseFilters = {
  search_term?: string;
  expense_title?: string;
  expense_category?: string; // or Types.ObjectId string
  expense_date?: string | Date;
  payment_method?: string;
  expense_item_type?: string;
};
