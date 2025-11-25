import httpStatus from "http-status";
import { SortOrder } from "mongoose";
import ApiError from "../../../errors/ApiError";
import { paginationHelper } from "../../../helpers/paginationHelper";
import { IPaginationOptions } from "../../../interfaces/paginationType";
import { IStock, IStockPayload } from "./stock.interface";
import { Stock } from "./stock.model";
import { IFilterOption } from "../order/order.interface";

const createStock = async (data: IStock) => {
  const stock = await Stock.create(data);

  if (!stock) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Failed to create stock");
  }

  return stock;
};

const getAllStocks = async (
  filters: IFilterOption,
  paginationOptions: IPaginationOptions
) => {
  const { search_term, ...filterData } = filters;

  const searchFields = ["supplier_id", "product_id", "stock_manage_status"];

  const andCondition = [];

  // Search term condition
  if (search_term) {
    andCondition.push({
      $or: searchFields.map((field) => ({
        [field]: { $regex: search_term, $options: "i" },
      })),
    });
  }

  // Filter conditions
  if (Object.keys(filterData).length > 0) {
    andCondition.push({
      $and: Object.entries(filterData).map(([field, value]) => ({
        [field]: value,
      })),
    });
  }

  const whereCondition = andCondition.length > 0 ? { $and: andCondition } : {};

  const { page, limit, skip, sort_by, sort_order } =
    paginationHelper.calculatePagination(paginationOptions);

  const sortConditions: { [key: string]: SortOrder } = {};
  if (sort_by && sort_order) {
    sortConditions[sort_by] = sort_order;
  }

  const data = await Stock.find(whereCondition)
    .sort({ ...sortConditions, createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Stock.countDocuments(whereCondition);

  return {
    meta: { page, limit, total },
    data,
  };
};

const getSingleStock = async (id: string) => {
  const stock = await Stock.findById(id);

  if (!stock) {
    throw new ApiError(httpStatus.NOT_FOUND, "Stock not found");
  }

  return stock;
};

const updateStock = async (id: string, payload: IStockPayload) => {
  const updatedStock = await Stock.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });

  if (!updatedStock) {
    throw new ApiError(httpStatus.NOT_FOUND, "Stock not found");
  }

  return updatedStock;
};

const deleteStock = async (id: string) => {
  const deletedStock = await Stock.findByIdAndDelete(id);

  if (!deletedStock) {
    throw new ApiError(httpStatus.NOT_FOUND, "Stock not found");
  }

  return deletedStock;
};

export const StockService = {
  createStock,
  getAllStocks,
  getSingleStock,
  updateStock,
  deleteStock,
};