import httpStatus from "http-status";
import ApiError from "../../../../errors/ApiError";
import { ICashBalance } from "./cashBalance.interface";
import { CashBalanceModel } from "./cashBalance.model";
import { BankBalanceModel } from "../bankBalance/bankBalance.model";
import { IPaymentPayload } from "../bankBalance/bankBalance.interface";
import { ClientSession, Types } from "mongoose";
import { CashBalanceUpdateHistoryService } from "../cashBalanceHistory/cashBalanceHistory.service";
import { CashBalanceHistoryModel } from "../cashBalanceHistory/cashBalanceHistory.model";

// Get Cash Balance (single document)
const getCashBalance = async () => {
  const cashBalance = await CashBalanceModel.findOne({}, { __v: 0 });

  if (!cashBalance) {
    throw new ApiError(httpStatus.NOT_FOUND, "Cash balance not found");
  }

  return cashBalance;
};
const balanceHistory = async () => {
  const cashBalance = await CashBalanceHistoryModel.find({}, { __v: 0 }).sort({
    createdAt: "desc",
  });

  if (!cashBalance) {
    throw new ApiError(httpStatus.NOT_FOUND, "Cash balance not found");
  }

  return cashBalance;
};

// Create Cash Balance (cannot include balance)
const createCashBalance = async (data: ICashBalance) => {
  const existing = await CashBalanceModel.findOne();

  if (existing) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Cash balance already exists! Use /balance instead."
    );
  }

  // Prevent setting balance inside create
  if (data.cash_balance !== undefined) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    delete (data as any).cash_balance;
  }

  const created = await CashBalanceModel.create({
    cash_balance: 0, // always starts at zero
  });

  return created;
};

// Update fields EXCEPT balance
// const updateCashBalance = async (payload: Partial<ICashBalance>) => {
//   const existing = await CashBalanceModel.findOne();

//   if (!existing) {
//     throw new ApiError(httpStatus.NOT_FOUND, "Cash balance not found");
//   }

//   //  DO NOT update balance here
//   if (payload.cashBalance !== undefined) {
//     delete payload.cashBalance;
//   }

//   const updated = await CashBalanceModel.findByIdAndUpdate(
//     existing._id,
//     { $set: payload },
//     { new: true, runValidators: true }
//   );

//   return updated;
// };

// Change balance (only allowed route)
const changeBalance = async (balance: number) => {
  const existing = await CashBalanceModel.findOne({}, { __v: 0 });

  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, "Cash balance not found");
  }

  existing.cash_balance = balance;
  await existing.save();

  return existing;
};

export const makePayment = async (
  payload: IPaymentPayload & { note?: string },
  auth_user_id: string | Types.ObjectId,
  session: ClientSession
) => {
  const { wallet_type, balance_type, bank_id, amount } = payload;

  if (wallet_type === "bank") {
    if (!bank_id) {
      throw new ApiError(400, "Bank ID is required for bank payment");
    }

    const bank = await BankBalanceModel.findById(bank_id).session(session);
    if (!bank) {
      throw new ApiError(404, "Bank account not found");
    }

    let new_balance: number;

    if (balance_type === "credit") {
      new_balance = bank.bank_balance + amount;
    } else {
      new_balance = bank.bank_balance - amount;

      if (new_balance < 0) {
        throw new ApiError(400, "Insufficient bank balance");
      }
    }

    await BankBalanceModel.findByIdAndUpdate(
      bank_id,
      { $set: { bank_balance: new_balance } },
      { session }
    );

    return {
      wallet_type: "bank",
      account_name: bank.account_name,
      previous_balance: bank.bank_balance,
      new_balance,
      transaction_amount: amount,
      balance_type,
    };
  } else {
    const cash = await CashBalanceModel.findOne().session(session);

    if (!cash) {
      throw new ApiError(404, "Cash balance not found");
    }

    let new_balance: number;

    // 🔹 If credit → add, if debit → subtract & prevent negative
    if (balance_type === "credit") {
      new_balance = cash.cash_balance + amount;
    } else {
      new_balance = cash.cash_balance - amount;

      if (new_balance < 0) {
        throw new ApiError(400, "Insufficient cash balance");
      }
    }

    // 🔹 UPDATE CASH BALANCE
    const newCas = await CashBalanceModel.findOneAndUpdate(
      {},
      { $set: { cash_balance: new_balance } },
      { session, new: true } // << return updated value
    );

    if (!newCas) {
      throw new ApiError(404, "Balance update failed");
    }

    // 🔹 Log history in SAME SESSION (await required)
    await CashBalanceUpdateHistoryService.createCashBalanceHistory(
      {
        cash_updated_by: auth_user_id,
        cash_balance_note: payload.note || "",
        new_balance: new_balance,
        previous_balance: cash.cash_balance,
      },
      session
    );

    return {
      previous_balance: cash.cash_balance,
      new_balance,
      transaction_amount: amount,
      balance_type,
    };
  }
};

export const CashBalanceService = {
  getCashBalance,
  createCashBalance,
  // updateCashBalance,
  changeBalance,
  balanceHistory,
};
