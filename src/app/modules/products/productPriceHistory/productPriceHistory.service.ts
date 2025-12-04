import { HttpStatusCode } from "axios";
import { IProductPriceHistory } from "./productPriceHistory.interface";
import { ProductPriceHistoryModel } from "./productPriceHistory.model";
import { ClientSession, SortOrder } from "mongoose";
import httpStatus from "http-status";
import { IFilterOption } from "../../orders/order/order.interface";
import { IPaginationOptions } from "../../../../interfaces/paginationType";
import ApiError from "../../../../errors/ApiError";
import { paginationHelper } from "../../../../helpers/paginationHelper";

export const createPriceHistory = async (
  data: IProductPriceHistory,
  session?: ClientSession | undefined
) => {
  const result = await ProductPriceHistoryModel.create([data], { session });

  if (!result) {
    throw new ApiError(
      HttpStatusCode.BadRequest,
      "Failed to store price history"
    );
  }

  return result;
};

const getAllPriceHistory = async (
  filters: IFilterOption,
  paginationOptions: IPaginationOptions
) => {
  const { searchTerm, ...filterData } = filters;

  // Fields allowed for searching
  const searchFields = ["product_previous_price", "product_updated_price"];
  const andCondition = [];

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

  const whereCondition = andCondition.length > 0 ? { $and: andCondition } : {};

  const { page, limit, skip, sort_by, sort_order } =
    paginationHelper.calculatePagination(paginationOptions);

  const sortCondition: { [key: string]: SortOrder } = {};
  if (sort_by && sort_order) sortCondition[sort_by] = sort_order;

  const data = await ProductPriceHistoryModel.find(whereCondition, { __v: 0 })
    .populate("product_id", "product_name product_sku")
    .populate("price_update_updated_by", "name email")
    .sort({ ...sortCondition, createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await ProductPriceHistoryModel.countDocuments(whereCondition);

  return {
    meta: { page, limit, total },
    data,
  };
};

const getSinglePriceHistory = async (id: string) => {
  const result = await ProductPriceHistoryModel.findById(id, { __v: 0 })
    .populate("product_id", "product_name")
    .populate("price_update_updated_by", "name email");

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, "Price history not found");
  }

  return result;
};

const deletePriceHistory = async (id: string) => {
  const result = await ProductPriceHistoryModel.findByIdAndDelete(id);

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, "Price history not found");
  }

  return result;
};

export const ProductPriceHistoryService = {
  createPriceHistory,
  getAllPriceHistory,
  getSinglePriceHistory,
  deletePriceHistory,
};
