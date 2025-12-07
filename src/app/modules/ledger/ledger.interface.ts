import { Types } from "mongoose";

export type ILedgerPayload = {
  [x: string]: number;
  ledger_title: string;

  ledger_debit?: number;
  ledger_credit?: number;

  created_by?: Types.ObjectId | string;
};

export type ILedger = ILedgerPayload & {
  _id: Types.ObjectId;
  createdAt: Date;
  ledger_balance: number;
  updatedAt: Date;
};
