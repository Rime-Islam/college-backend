import mongoose, { SortOrder } from "mongoose";
import { IBankBalance } from "./bankBalance.interface";
import { BankBalanceModel } from "./bankBalance.model";
import httpStatus from "http-status";
import ApiError from "../../../../errors/ApiError";
import { IFilterOption } from "../../order/order.interface";
import { IPaginationOptions } from "../../../../interfaces/paginationType";
import { paginationHelper } from "../../../../helpers/paginationHelper";
import { calculateBalanceType } from "../wallet.utils";
 
import { BankBalanceHistoryModel } from "../bankBalanceHistory/bankBalanceHistory.model";

// Create Bank Account
const createBankBalance = async (data: IBankBalance) => {
  const exists = await BankBalanceModel.findOne({
    account_number: data.account_number,
  });

  if (exists) {
    throw new ApiError(
      httpStatus.CONFLICT,
      "Account with this account number already exists"
    );
  } else {
    if (data.bank_balance < 0)
      throw new ApiError(httpStatus.CONFLICT, "Balance Cannot be Negative");

    const newAccount = await BankBalanceModel.create(data);

    return newAccount;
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
    .limit(limit);

  const total = await BankBalanceHistoryModel.countDocuments(whereCondition);

  return {
    meta: { page, limit, total },
    data,
  };
};

// Get All Bank Accounts (with pagination + filter)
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
  balance_type,
  bank_id,
}: {
  add_remove_balance: number;
  balance_note: string;
  balance_type: "add" | "deduct";
  bank_id: string;
}) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const existing = await BankBalanceModel.findById(bank_id)
      .session(session);

    if (!existing) {
      throw new ApiError(httpStatus.NOT_FOUND, "Bank account not found");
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
          updated_by: "69259a48fc44c735366db382",//note: update_by
        },
      ],
      { session }
    );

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

export const BankBalanceService = {
  createBankBalance,
  getAllBankBalances,
  getSingleBankBalance,
  updateInfoBankBalance,
  updateBalance,
  deleteBankBalance,
  balanceHistory,
};
