import { SortOrder, Types } from "mongoose";
import { IBankBalance } from "./bankBalance.interface";
import { BankBalanceModel } from "./bankBalance.model";
import httpStatus from "http-status";
import ApiError from "../../../../errors/ApiError";
import { IFilterOption } from "../../order/order.interface";
import { IPaginationOptions } from "../../../../interfaces/paginationType";
import { paginationHelper } from "../../../../helpers/paginationHelper";

// Create Bank Account
const createBankBalance = async (data: IBankBalance) => {
  const exists = await BankBalanceModel.findOne({
    accountNumber: data.accountNumber,
  });

  if (exists) {
    throw new ApiError(
      httpStatus.CONFLICT,
      "Account with this account number already exists"
    );
  }

  const newAccount = await BankBalanceModel.create(data);

  return newAccount;
};

// Get All Bank Accounts (with pagination + filter)
const getAllBankBalances = async (
  filters: IFilterOption,
  paginationOptions: IPaginationOptions
) => {
  const { searchTerm, ...filterData } = filters;

  const searchFields = ["accountName", "accountNumber", "bankName"];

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

  const { page, limit, skip, sortBy, sortOrder } =
    paginationHelper.calculatePagination(paginationOptions);

  const sortConditions: { [key: string]: SortOrder } = {};

  if (sortBy && sortOrder) sortConditions[sortBy] = sortOrder;

  const data = await BankBalanceModel.find(whereCondition,{"__v":0})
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
  const account = await BankBalanceModel.findById(id,{"__v":0});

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

  if (payload.accountNumber) {
    const exists = await BankBalanceModel.findOne({
      accountNumber: payload.accountNumber,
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
  if (payload.bankBalance !== undefined) {
    delete payload.bankBalance;
  }

  const updated = await BankBalanceModel.findByIdAndUpdate(
    id,
    { $set: payload },
    { new: true, runValidators: true }
  );

  return updated;
};

// Update Balance ONLY
const updateBalance = async (id: Types.ObjectId, newBalance: number) => {
  const account = await BankBalanceModel.findById(id);

  if (!account) {
    throw new ApiError(httpStatus.NOT_FOUND, "Bank account not found");
  }
  // log: store the records
  account.bankBalance = newBalance;
  await account.save();

  return account;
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
};
