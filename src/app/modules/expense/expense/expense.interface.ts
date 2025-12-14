import { Types } from "mongoose";
import { IStock, IStockPayload } from "../../stock/stock.interface";

import {
  IMaterial,
  IMaterialPayload,
} from "../../manufacture/material/material.interface";
import { IExpenseCategory } from "../expenseCategory/expenseCategory.interface";
import { IUser } from "../../authentication/user/user.interface";
import { IImage } from "../../products/product/product.interface";

export type IExpensePayload = {
  expense_amount: number;
  expense_date: Date;

  expense_note?: string;
  expense_category_id?: IExpenseCategory | string;
  expense_title: string;
  expense_voucher?: IImage;

  expense_supplier_id?: string;

  expense_product_id?: string;
  expense_product_quantity?: number;

  expense_product_production_id?: string;

  expense_material_id?: string;
  expense_material_quantity?: number;
  expense_material_purchase_id?: string;

  expense_customer_id?: string;

  bank_id?: string;
  payment_method?: string;
};

export type IDamageGoodsPayload = {
  expense_amount: number;
  expense_date: Date;
  expense_note?: string;
  expense_category_id?: Types.ObjectId;
  expense_category_name: string;
  expense_title: string;
  expense_product_id?: Types.ObjectId;
  expense_product_quantity?: number;
  expense_product_production_id?: Types.ObjectId;
  bank_id?: string;
  payment_method?: "cash" | "bank";
  created_by: string;
};

export type ICustomerPaymentPayload = {
  expense_amount: number;
  expense_date: Date;
  expense_note?: string;
  expense_title: string;
  expense_voucher?: IImage;
  expense_customer_id: string;
  bank_id?: string;
  payment_method?: "cash" | "bank";
  created_by: string;
};

export type IExpensePayloadSupplier = {
  expense_amount: number;
  expense_date: Date;
  expense_note?: string;
  expense_category_id?: string;
  expense_title: string;
  expense_voucher?: IImage;

  expense_supplier_id?: string;
  bank_id?: string;
  payment_method?: "cash" | "bank";
  created_by: string;
};

export type IExpensePayloadGeneral = {
  expense_amount: number;
  expense_date: Date;
  expense_note?: string;
  expense_category_id?: string;
  expense_title: string;
  expense_voucher?: IImage;
  bank_id?: string;
  payment_method?: "cash" | "bank";
  created_by: string;
};

export type IExpense = IExpensePayload & {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
  created_by: IUser | string;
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
    | IMaterialPayload
    | IMaterial;
};
export type TExpenseFilters = {
  dateRange: string;

  searchTerm?: string;

  expense_title?: string;

  expense_category_id?: string;

  expense_date?: string | Date;

  payment_method?: "cash" | "bank";

  expense_supplier_id?: string;

  // CUSTOMER filter
  expense_customer_id?: string;

  bank_id?: string;

  expense_product_id?: string;
  expense_product_production_id?: string;

  expense_material_id?: string;
  expense_material_purchase_id?: string;

  expense_amount?: number;
};
