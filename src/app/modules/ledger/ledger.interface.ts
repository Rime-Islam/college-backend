import { Types } from "mongoose";

export type TLedgerCategory =
  | "order"
  | "manufacture_purchase"
  | "salary";

export type TLedgerPayload = {
  ledger_title: string;
  ledger_item_name?: string;
  ledger_category: TLedgerCategory | string;

  ledger_debit_amount?: number;
  ledger_credit_amount?: number;

  ledger_balance?: number;
  payment_by?: "cash" | "bank";

  ledger_notes?: string;

  created_by?: Types.ObjectId;
};

export type TLedger = TLedgerPayload & {
  _id: Types.ObjectId;
  ledger_id: string;
  createdAt: Date;
  updatedAt: Date;
};
