import httpStatus from "http-status";
import ApiError from "../../../../errors/ApiError";
import { CashBalanceModel } from "./cashBalance.model";
import { BankBalanceModel } from "../bankBalance/bankBalance.model";
import { IPaymentPayload } from "../bankBalance/bankBalance.interface";
import mongoose, { ClientSession, Types } from "mongoose";
// import { CashBalanceUpdateHistoryService } from "../cashBalanceHistory/cashBalanceHistory.service";
import { CashBalanceHistoryModel } from "../cashBalanceHistory/cashBalanceHistory.model";
import { calculateBalanceType } from "../wallet.utils";
import handleWallet from "../wallet.service";
import { publishLedger } from "../../ledger/ledger.service";

// Get Cash Balance (single document)
const getCashBalance = async () => {
  const cashBalance = await CashBalanceModel.findOne({}, { __v: 0 });

  return cashBalance || {};
};
const balanceHistory = async () => {
  const cashBalance = await CashBalanceHistoryModel.find({}, { __v: 0 })
    .sort({ createdAt: "desc" })
    .populate({
      path: "updated_by",
      select: "user_name user_role",
      populate: {
        path: "user_role",
        select: "role_name",
      },
    });

  if (!cashBalance) {
    throw new ApiError(httpStatus.NOT_FOUND, "Cash History not found");
  }

  return cashBalance;
};

// Create Cash Balance (cannot include balance)
const createCashBalance = async ({
  add_remove_balance,
  updated_by,
}: {
  add_remove_balance: number;
  updated_by: string;
}) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const existing = await CashBalanceModel.findOne().session(session);
    if (existing) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Cash balance already exists! Use /balance instead."
      );
    }

    if (add_remove_balance < 0)
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Cash Balance Cannot be negative"
      );

    const created = await CashBalanceModel.create(
      [
        {
          cash_balance: add_remove_balance,
        },
      ],
      { session }
    );

    if (add_remove_balance > 0) {
      await CashBalanceHistoryModel.create(
        [
          {
            add_remove_balance,
            balance_note: "Cash Balance Initialized",
            balance_type: "add",
            previous_balance: 0,
            new_balance: add_remove_balance,
            updated_by,
          },
        ],
        { session }
      );

      await publishLedger(
        {
          ledger_title: "Initial Cash Balance Deposit",
          ledger_credit: add_remove_balance,
        },
        session
      );

      


    }

    await session.commitTransaction();
    return created;
  } catch (error) {
    if (session.inTransaction()) await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

// Change balance
const changeBalance = async ({
  add_remove_balance,
  balance_note,
  balance_type,
  updated_by,
}: {
  add_remove_balance: number;
  balance_note: string;
  balance_type: "add" | "deduct";
  updated_by?: string;
}) => {
  updated_by = "69259a48fc44c735366db382"; //node: updated_by
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    // find existing
    const existing = await CashBalanceModel.findOne({}, { __v: 0 }).session(
      session
    );

    if (!existing) {
      throw new ApiError(httpStatus.NOT_FOUND, "Cash balance not found");
    }

    const previousBalance = existing.cash_balance;

    // calculate new balance
    const newBalance = calculateBalanceType({
      add_remove_balance,
      balance_type,
      previousBalance,
    });

    existing.cash_balance = newBalance;

    // write history manually (NOT via handleWallet)
    await CashBalanceHistoryModel.create(
      [
        {
          add_remove_balance,
          balance_type,
          previous_balance: previousBalance,
          new_balance: newBalance,
          balance_note,
          updated_by: updated_by,
        },
      ],
      { session }
    );
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const ledgerInfo: any = {
      ledger_title:
        balance_type === "add"
          ? "Cash deposit in Cash Balance"
          : "Cash withdrawal from Cash Balance",
      created_by: updated_by,
    };
    if (balance_type === "add") ledgerInfo.ledger_credit = add_remove_balance;
    else ledgerInfo.ledger_debit = add_remove_balance;
    await publishLedger(ledgerInfo, session);
    // save balance
    await existing.save({ session });

    await session.commitTransaction();

    return existing;
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    throw error;
  } finally {
    session.endSession();
  }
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

    if (bank.bank_status !== "active") {
      throw new ApiError(
        400,
        "Bank account is inactive — cannot transfer to cash"
      );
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

    if (balance_type === "credit") {
      new_balance = cash.cash_balance + amount;
    } else {
      new_balance = cash.cash_balance - amount;

      if (new_balance < 0) {
        throw new ApiError(400, "Insufficient cash balance");
      }
    }

    const newCas = await CashBalanceModel.findOneAndUpdate(
      {},
      { $set: { cash_balance: new_balance } },
      { session, new: true } // << return updated value
    );

    if (!newCas) {
      throw new ApiError(404, "Balance update failed");
    }

    // 🔹 Log history in SAME SESSION (await required)
    // await CashBalanceUpdateHistoryService.createCashBalanceHistory(
    //   {
    //     updated_by: auth_user_id,
    //     balance_note: payload.note || "",
    //     new_balance: new_balance,
    //     previous_balance: cash.cash_balance,
    //   },
    //   session
    // );

    return {
      previous_balance: cash.cash_balance,
      new_balance,
      transaction_amount: amount,
      balance_type,
    };
  }
};

const changeCashBalanceToBank = async ({
  add_remove_balance,
  balance_note,
  bank_id,
  updated_by,
}: {
  add_remove_balance: number;
  balance_note: string;
  bank_id: string;
  updated_by: string;
}) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const cash = await CashBalanceModel.findOne().session(session);
    if (!cash) {
      throw new ApiError(404, "Cash balance not found");
    }

    const bank = await BankBalanceModel.findById(bank_id).session(session);
    if (!bank) {
      throw new ApiError(404, "Bank account not found");
    }
    if (bank.bank_status !== "active") {
      throw new ApiError(
        400,
        "Bank account is inactive — cannot transfer to cash"
      );
    }

    if (cash.cash_balance < add_remove_balance) {
      throw new ApiError(400, "Insufficient cash balance");
    }

    await handleWallet(
      {
        add_remove_balance,
        balance_note: `Cash → Bank: ${bank.bank_name}. ${balance_note}`,
        balance_type: "deduct",
        payment_type: "cash",
        updated_by: updated_by,
      },
      session
    );

    await handleWallet(
      {
        add_remove_balance,
        balance_note: `Received from Cash. ${balance_note}`,
        balance_type: "add",
        payment_type: "bank",
        bank_id,
        updated_by: updated_by,
      },
      session
    );

    await session.commitTransaction();

    const updatedCash = await CashBalanceModel.findOne();
    const updatedBank = await BankBalanceModel.findById(bank_id);

    return {
      success: true,
      message: "Cash transferred to bank successfully",
      cash: updatedCash,
      bank: updatedBank,
    };
  } catch (error) {
    if (session.inTransaction()) await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

export const CashBalanceService = {
  getCashBalance,
  createCashBalance,
  // updateCashBalance,
  changeCashBalanceToBank,
  changeBalance,
  balanceHistory,
};
