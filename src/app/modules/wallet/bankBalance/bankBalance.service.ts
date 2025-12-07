import mongoose, { SortOrder } from "mongoose";
import { IBankBalance } from "./bankBalance.interface";
import { BankBalanceModel } from "./bankBalance.model";
import httpStatus from "http-status";
import ApiError from "../../../../errors/ApiError";
import { IFilterOption } from "../../orders/order/order.interface";
import { IPaginationOptions } from "../../../../interfaces/paginationType";
import { paginationHelper } from "../../../../helpers/paginationHelper";
import { calculateBalanceType } from "../wallet.utils";

import { BankBalanceHistoryModel } from "../bankBalanceHistory/bankBalanceHistory.model";
import handleWallet, { IWalletParams } from "../wallet.service";
import { CashBalanceModel } from "../cashBalance/cashBalance.model";
import { ILedgerPayload } from "../../ledger/ledger.interface";
import { publishLedger } from "../../ledger/ledger.service";

// Create Bank Account
const createBankBalance = async (data: IBankBalance & IWalletParams) => {
  const session = await mongoose.startSession();
  data.bank_status = "active";
  try {
    session.startTransaction();

    // Check existing account number
    const exists = await BankBalanceModel.findOne({
      account_number: data.account_number,
    }).session(session);

    if (exists) {
      throw new ApiError(
        httpStatus.CONFLICT,
        "Account with this account number already exists"
      );
    }

    if (data.bank_balance < 0) {
      throw new ApiError(httpStatus.CONFLICT, "Balance Cannot be Negative");
    }

    const initialBalance = data.bank_balance || 0;

    const [newAccount] = await BankBalanceModel.create(
      [
        {
          account_name: data.account_name,
          account_number: data.account_number,
          bank_balance: 0,  
          bank_name: data.bank_name,
          created_by: data.updated_by,
          updated_by: data.updated_by,
        },
      ],
      { session }
    );

    if (initialBalance > 0) {
      const ledgerInfo: ILedgerPayload = {
        ledger_title: "Set Initial Balance on " + data.bank_name,
        created_by: data.updated_by as string,
      };
      ledgerInfo.ledger_credit = initialBalance;
      await publishLedger(ledgerInfo, session);

      await handleWallet(
        {
          add_remove_balance: initialBalance,
          balance_note:
            "New Account: " + (data.balance_note || "Initial Bank Balance"),
          balance_type: "add",
          bank_id: newAccount._id.toString(),
          payment_type: "bank",
          updated_by: data.updated_by,
        },
        session
      );
    }

    await session.commitTransaction();
    return newAccount;
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    throw error;
  } finally {
    session.endSession();
  }
};

const balanceHistory = async (
  filters: IFilterOption,
  paginationOptions: IPaginationOptions
) => {
  const { searchTerm, ...filterData } = filters;

  const searchFields = [
    "balance_type",
    "balance_note",
    "bank_id",
    "searchTerm",
  ];
  const andConditions = [];

  if (searchTerm) {
    andConditions.push({
      $or: searchFields.map((field) => ({
        [field]: { $regex: searchTerm, $options: "i" },
      })),
    });
  }

  if (Object.keys(filterData).length) {
    andConditions.push({
      $and: Object.entries(filterData).map(([key, value]) => ({
        [key]: value,
      })),
    });
  }

  const whereCondition =
    andConditions.length > 0 ? { $and: andConditions } : {};

  const { page, limit, skip, sort_by, sort_order } =
    paginationHelper.calculatePagination(paginationOptions);

  const sortConditions: { [key: string]: SortOrder } = {};

  if (sort_by && sort_order) sortConditions[sort_by] = sort_order;
  else sortConditions["createdAt"] = "desc";

  const data = await BankBalanceHistoryModel.find(whereCondition, { __v: 0 })
    .sort(sortConditions)
    .skip(skip)
    .limit(limit)
    .populate({
      path: "updated_by",
      select: "user_name user_role",
      populate: {
        path: "user_role",
        select: "role_name",
      },
    });

  const total = await BankBalanceHistoryModel.countDocuments(whereCondition);

  return {
    meta: { page, limit, total },
    data,
  };
};
const balanceHistoryById = async (
  id: string,
  filters: IFilterOption,
  paginationOptions: IPaginationOptions
) => {
  const { searchTerm, ...filterData } = filters;

  const searchFields = [
    "balance_type",
    "balance_note",
    "bank_id",
    "searchTerm",
  ];
  const andConditions = [];

  if (searchTerm) {
    andConditions.push({
      $or: searchFields.map((field) => ({
        [field]: { $regex: searchTerm, $options: "i" },
      })),
    });
  }

  if (Object.keys(filterData).length) {
    andConditions.push({
      $and: Object.entries(filterData).map(([key, value]) => ({
        [key]: value,
      })),
    });
  }

  const whereCondition =
    andConditions.length > 0 ? { $and: andConditions } : {};

  const { page, limit, skip, sort_by, sort_order } =
    paginationHelper.calculatePagination(paginationOptions);

  const sortConditions: { [key: string]: SortOrder } = {};

  if (sort_by && sort_order) sortConditions[sort_by] = sort_order;
  else sortConditions["createdAt"] = "desc";

  const data = await BankBalanceHistoryModel.find(
    { bank_id: id, ...whereCondition },
    { __v: 0 }
  )
    .populate("updated_by", "user_name")
    .sort(sortConditions)
    .skip(skip)
    .limit(limit);

  const total = await BankBalanceHistoryModel.countDocuments(whereCondition);

  return {
    meta: { page, limit, total },
    data,
  };
};

// Get All Bank Accounts
const getAllBankBalances = async (
  filters: IFilterOption,
  paginationOptions: IPaginationOptions
) => {
  const { searchTerm, ...filterData } = filters;

  const searchFields = ["account_name", "account_number", "bank_name"];

  const andConditions = [];

  if (searchTerm) {
    andConditions.push({
      $or: searchFields.map((field) => ({
        [field]: { $regex: searchTerm, $options: "i" },
      })),
    });
  }

  if (Object.keys(filterData).length) {
    andConditions.push({
      $and: Object.entries(filterData).map(([key, value]) => ({
        [key]: value,
      })),
    });
  }

  const whereCondition =
    andConditions.length > 0 ? { $and: andConditions } : {};

  const { page, limit, skip, sort_by, sort_order } =
    paginationHelper.calculatePagination(paginationOptions);

  const sortConditions: { [key: string]: SortOrder } = {};

  if (sort_by && sort_order) sortConditions[sort_by] = sort_order;

  const data = await BankBalanceModel.find(whereCondition, { __v: 0 })
    .sort(sortConditions)
    .skip(skip)
    .limit(limit);

  const total = await BankBalanceModel.countDocuments(whereCondition);

  return {
    meta: { page, limit, total },
    data,
  };
};

// Get Single Bank Account
const getSingleBankBalance = async (id: string) => {
  const account = await BankBalanceModel.findById(id, { __v: 0 });

  if (!account) {
    throw new ApiError(httpStatus.NOT_FOUND, "Bank account not found");
  }

  return account;
};

// Update Bank Info (NOT BALANCE)
const updateInfoBankBalance = async (
  id: string,
  payload: Partial<IBankBalance>
) => {
  const account = await BankBalanceModel.findById(id);

  if (!account) {
    throw new ApiError(httpStatus.NOT_FOUND, "Bank account not found");
  }

  if (payload?.bank_balance !== undefined) {
    throw new ApiError(
      httpStatus.UNPROCESSABLE_ENTITY,
      "Bank Balance cannot be updated manually"
    );
  }

  delete payload.bank_balance;

  if (payload.account_number) {
    const exists = await BankBalanceModel.findOne({
      account_number: payload.account_number,
      _id: { $ne: id },
    });

    if (exists) {
      throw new ApiError(
        httpStatus.CONFLICT,
        "Another account already uses this account number"
      );
    }
  }

  // Prevent balance update here
  if (payload.bank_balance !== undefined) {
    delete payload.bank_balance;
  }

  const updated = await BankBalanceModel.findByIdAndUpdate(
    id,
    { $set: payload },
    { new: true, runValidators: true }
  );

  return updated;
};

// Update Balance ONLY
const updateBalance = async ({
  add_remove_balance,
  balance_note,
  bank_id,
  balance_type,
  updated_by,
}: {
  add_remove_balance: number;
  balance_note: string;
  balance_type: "add" | "deduct";
  bank_id: string;
  updated_by?: string;
}) => {
  const session = await mongoose.startSession();
  updated_by = "692816a18d111537f71e7a91";

  try {
    session.startTransaction();

    const existing = await BankBalanceModel.findById(bank_id).session(session);

    if (!existing) {
      throw new ApiError(httpStatus.NOT_FOUND, "Bank account not found");
    }

    if (existing.bank_status === "inactive") {
      throw new ApiError(400, "Bank account is inactive — action not allowed");
    }

    const previousBalance = existing.bank_balance;

    const newBalance = calculateBalanceType({
      add_remove_balance,
      balance_type,
      previousBalance,
    });

    existing.bank_balance = newBalance;
    await existing.save({ session });

    await BankBalanceHistoryModel.create(
      [
        {
          bank_id: existing._id,
          add_remove_balance,
          balance_type,
          previous_balance: previousBalance,
          new_balance: newBalance,
          balance_note,
          updated_by,
        },
      ],
      { session }
    );
 
    const ledgerInfo: ILedgerPayload = {
      ledger_title: "Update balance in " + existing.bank_name,
      created_by: updated_by as string,
    };

    if (balance_type === "add") {
      ledgerInfo.ledger_credit = add_remove_balance;
    } else {
      ledgerInfo.ledger_debit = add_remove_balance; 
    }

    await publishLedger(ledgerInfo, session); 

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
// Delete Account
const deleteBankBalance = async (id: string) => {
  const deleted = await BankBalanceModel.findByIdAndDelete(id);

  if (!deleted) {
    throw new ApiError(httpStatus.NOT_FOUND, "Bank account not found");
  }

  return deleted;
};

// Status Update
const update_status = async (id: string) => {
  const exist = await BankBalanceModel.findById(id);

  if (!exist) {
    throw new ApiError(httpStatus.NOT_FOUND, "Bank account not found");
  }

  const newStatus = exist.bank_status === "active" ? "inactive" : "active";

  const updated = await BankBalanceModel.findByIdAndUpdate(
    id,
    { bank_status: newStatus },
    { new: true }
  );

  return updated;
};

// transfer balance Account
export const balanceTransferToBank = async (data: {
  add_remove_balance: number;
  balance_note: string;
  from_bank_id: string;
  to_bank_id: string;
  updated_by: string;
}) => {
  data.updated_by = "692816a18d111537f71e7a91";

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const {
      add_remove_balance,
      from_bank_id,
      to_bank_id,
      updated_by,
      balance_note,
    } = data;

    if (from_bank_id === to_bank_id) {
      throw new ApiError(400, "Cannot transfer between the same bank accounts");
    }

    const fromBank = await BankBalanceModel.findById(from_bank_id).session(
      session
    );
    if (!fromBank) throw new ApiError(404, "Sender bank account not found");

    const toBank = await BankBalanceModel.findById(to_bank_id).session(session);
    if (!toBank) throw new ApiError(404, "Receiver bank account not found");

    if (fromBank.bank_balance < add_remove_balance) {
      throw new ApiError(400, "Insufficient balance in sender account");
    }
    if (fromBank.bank_status !== "active") {
      throw new ApiError(400, "Sender bank account is inactive");
    }

    if (toBank.bank_status !== "active") {
      throw new ApiError(400, "Receiver bank account is inactive");
    }

    await handleWallet(
      {
        payment_type: "bank",
        add_remove_balance,
        balance_note: `Transfer to ${toBank.bank_name} from ${balance_note}.\n
        Note: ${data.balance_note}`,
        balance_type: "deduct",
        bank_id: from_bank_id,
        updated_by,
      },
      session
    );

    await handleWallet(
      {
        payment_type: "bank",
        add_remove_balance,
        balance_note: `Received from ${fromBank.bank_name} to ${balance_note}.\n
        Note: ${data.balance_note}`,
        balance_type: "add",
        bank_id: to_bank_id,
        updated_by,
      },
      session
    );

    await session.commitTransaction();

    return {
      success: true,
      message: "Bank to bank transfer completed successfully",
      sender: {
        bank_id: from_bank_id,
        operation: "deduct",
      },
      receiver: {
        bank_id: to_bank_id,
        operation: "add",
      },
      amount: add_remove_balance,
    };
  } catch (error) {
    if (session.inTransaction()) await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

// transfer balance Account
export const balanceTransferToCash = async (data: {
  add_remove_balance: number;
  balance_note: string;
  bank_id: string;
  updated_by?: string;
}) => {
  data.updated_by = "692816a18d111537f71e7a91"; // note: updated_by from authorize user

  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const { add_remove_balance, bank_id, updated_by, balance_note } = data;

    const bank = await BankBalanceModel.findById(bank_id).session(session);
    if (!bank) throw new ApiError(404, "Bank account not found");
    if (bank.bank_status !== "active") {
      throw new ApiError(
        400,
        "Bank account is inactive — cannot transfer to cash"
      );
    }

    const cash = await CashBalanceModel.findOne().session(session);
    if (!cash) throw new ApiError(404, "Cash Balance not found");

    if (bank.bank_balance < add_remove_balance) {
      throw new ApiError(400, "Insufficient balance in bank account");
    }

    await handleWallet(
      {
        payment_type: "bank",
        add_remove_balance,
        balance_note: `Transfer in Cash Balance.\n
        Note: ${balance_note}`,
        balance_type: "deduct",
        bank_id: bank._id as unknown as string,
        updated_by,
      },
      session
    );

    await handleWallet(
      {
        payment_type: "cash",
        add_remove_balance,
        balance_note: `Received from ${bank.bank_name} ${
          balance_note &&
          `.\n
        Note:` + balance_note
        }`,
        balance_type: "add",
        updated_by,
      },
      session
    );

    await session.commitTransaction();

    return {
      success: true,
      message: "Bank to bank transfer completed successfully",
      sender: {
        bank_id: bank._id,
        operation: "deduct",
      },
      receiver: {
        bank_id: "cash",
        operation: "add",
      },
      amount: add_remove_balance,
    };
  } catch (error) {
    if (session.inTransaction()) await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

export const BankBalanceService = {
  createBankBalance,
  getAllBankBalances,
  getSingleBankBalance,
  updateInfoBankBalance,
  updateBalance,
  deleteBankBalance,
  balanceHistory,
  balanceTransferToBank,
  balanceHistoryById,
  balanceTransferToCash,
  update_status,
};
