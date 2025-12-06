import { ObjectId } from "mongoose";

export interface orderProduct {
  product_name: string;
  product_price: number;
  product_unit_name: string;
  product_quantity: number;
  discount_percentage?: number;
  discount_amount?: number;
  vat_percentage?: number;
  total_price: number;
}

export interface IOrder {
  _id?: ObjectId;
  order_id: string;
  order_products: orderProduct[];
  order_status: "pending" | "completed" | "canceled";
  discount_percentage?: number;
  discount_amount?: number;
  vat_percentage?: number;
  payment_status?: "paid" | "unpaid" | "partial";
  payment_method?: "cash" | "card" | "mobile_banking" | "other";
  sub_total: number;
  grand_total: number;
  customer_name: string;
  customer_phone: string;
  customer_address?: string;
  dealer_name: string;
}

export type IFilterOption = {
  searchTerm?: string;
};

export interface IOrderPayload {
  _id?: ObjectId;
  order_id: string;
  order_products: orderProduct[];
  order_status: "pending" | "completed" | "canceled"; //by default "completed"
  discount_percentage?: number;
  discount_amount?: number;
  vat_percentage?: number;
  payment_status?: "paid" | "unpaid" | "partial"; // by default "paid"
  payment_method?: "cash" | "card" | "mobile_banking" | "other"; // by default "cash"
  sub_total: number;
  grand_total: number;
  discount_type?: string;
  customer_name: string;
  customer_phone: string;
  customer_address?: string;
  dealer_name: string;
}
