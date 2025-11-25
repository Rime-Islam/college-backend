import { Types } from "mongoose";

export type TLedgerCategory =
  | "order"
  | "manufacture_material"
  | "manufacture_purchase"
  | "salary";

export type TLedgerPayload = {
  ledger_title: string;
  ledger_category: TLedgerCategory | string;

  ledger_debit_amount?: number;
  ledger_credit_amount?: number;

  balance_after?: number;
  payment_by?: "cash" | "bank";

  ledger_notes?: string;

  created_by?: Types.ObjectId;
};

export type TLedger = TLedgerPayload & {
  _id: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
};
