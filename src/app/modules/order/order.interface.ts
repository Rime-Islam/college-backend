import { ObjectId } from "mongoose";

export interface orderProduct {
  productName: string;
  productPrice: number;
  unitName: string; // e.g., kg, liter, piece
  productQuantity: number;
  discountPercentage?: number;
  discountAmount?: number;
  vatPercentage?: number;
  totalPrice: number
}

export interface IOrder {
  _id?: ObjectId;
  orderId: string;
  orderProducts: orderProduct[];
  orderStatus: 'pending' | 'completed' | 'canceled'; //by default "completed"
  discountPercentage?: number;
  discountAmount?: number;
  vatPercentage?: number;
  paymentStatus?: 'paid' | 'unpaid' | 'partial'; // by default "paid"
  paymentMethod?: 'cash' | 'card' | 'mobile_banking' | 'other'; // by default "cash"
  subTotal: number;
  grandTotal: number;
  customerName: string;
  customerPhone: string;
  customerAddress?: string;
  dealerName: string;
}

export type IFilterOption = {
  searchTerm?: string;
};

export interface IOrderPayload {
  _id?: ObjectId;
  orderId: string;
  orderProducts: orderProduct[];
  orderStatus: 'pending' | 'completed' | 'canceled'; //by default "completed"
  discountPercentage?: number;
  discountAmount?: number;
  vatPercentage?: number;
  paymentStatus?: 'paid' | 'unpaid' | 'partial'; // by default "paid"
  paymentMethod?: 'cash' | 'card' | 'mobile_banking' | 'other'; // by default "cash"
  subTotal: number;
  grandTotal: number;
  discountType?: string;
  customerName: string;
  customerPhone: string;
  customerAddress?: string;
  dealerName: string;
}