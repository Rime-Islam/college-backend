import { ClientSession, SortOrder } from "mongoose";

import httpStatus from "http-status";

import { IFilterOption } from "../../orders/order/order.interface"; // using same filter type style
import { CashBalanceHistoryModel } from "./cashBalanceHistory.model";
import ApiError from "../../../../errors/ApiError";
import { IPaginationOptions } from "../../../../interfaces/paginationType";
import { paginationHelper } from "../../../../helpers/paginationHelper";
import { ICashBalanceHistory } from "./cashBalanceHistory.interface";

const createCashBalanceHistory = async (
  data: ICashBalanceHistory,
  session?: ClientSession
) => {
  const result = await CashBalanceHistoryModel.create([data], { session });

  if (!result || result.length === 0) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Failed to record balance update"
    );
  }

  return result[0];
};

const getAllCashBalanceHistory = async (
  filters: IFilterOption,
  paginationOptions: IPaginationOptions
) => {
  const { searchTerm, ...filterData } = filters;

  const searchFields = ["cash_balance_note"];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const andCondition: any[] = [];

  if (searchTerm) {
    andCondition.push({
      $or: searchFields.map((field) => ({
        [field]: { $regex: searchTerm, $options: "i" },
      })),
    });
  }

  if (Object.keys(filterData).length) {
    andCondition.push({
      $and: Object.entries(filterData).map(([field, value]) => ({
        [field]: value,
      })),
    });
  }

  const whereCondition = andCondition.length ? { $and: andCondition } : {};

  const { page, limit, skip, sort_by, sort_order } =
    paginationHelper.calculatePagination(paginationOptions);

  const sortCondition: { [key: string]: SortOrder } = {};
  if (sort_by && sort_order) sortCondition[sort_by] = sort_order;

  const data = await CashBalanceHistoryModel.find(whereCondition, { __v: 0 })
    .populate("updated_by", "name email")
    .sort({ ...sortCondition, createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await CashBalanceHistoryModel.countDocuments(whereCondition);

  return {
    meta: { page, limit, total },
    data,
  };
};

const getSingleCashBalanceHistory = async (id: string) => {
  const data = await CashBalanceHistoryModel.findById(id, { __v: 0 }).populate(
    "updated_by",
    "name email"
  );

  if (!data)
    throw new ApiError(httpStatus.NOT_FOUND, "Cash balance history not found");
  return data;
};

const updateCashBalanceHistory = async (
  id: string,
  payload: Partial<ICashBalanceHistory>
) => {
  const result = await CashBalanceHistoryModel.findByIdAndUpdate(
    id,
    { $set: payload },
    { new: true, runValidators: true }
  );

  if (!result)
    throw new ApiError(httpStatus.NOT_FOUND, "Cash balance history not found");

  return result;
};

const deleteCashBalanceHistory = async (id: string) => {
  const result = await CashBalanceHistoryModel.findByIdAndDelete(id);

  if (!result)
    throw new ApiError(httpStatus.NOT_FOUND, "Cash balance history not found");
  return result;
};

export const CashBalanceUpdateHistoryService = {
  createCashBalanceHistory,
  getAllCashBalanceHistory,
  getSingleCashBalanceHistory,
  updateCashBalanceHistory,
  deleteCashBalanceHistory,
};
