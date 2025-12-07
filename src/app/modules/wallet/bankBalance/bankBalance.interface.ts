import { Schema, Types } from "mongoose";

export interface IBankBalance {
  _id?: Schema.Types.ObjectId;

  account_name: string;
  account_number: string;
  bank_name: string;
  bank_balance: number;
  bank_status:"active"|"inactive"

  createdAt?: Date;
  updatedAt?: Date;
}


export interface IPaymentPayload {
  wallet_type: 'bank' | 'cash';
  balance_type: 'credit' | 'debit';
  bank_id?: Types.ObjectId;
  amount: number;
}