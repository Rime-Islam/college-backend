import httpStatus from "http-status";
import { SortOrder } from "mongoose";
import ApiError from "../../../errors/ApiError";
import { paginationHelper } from "../../../helpers/paginationHelper";
import { IPaginationOptions } from "../../../interfaces/paginationType";
import { IStockPayload } from "./stock.interface";
import { Stock } from "./stock.model";
import { IFilterOption } from "../orders/order/order.interface";

// import { createPriceHistory } from "../productPriceHistory/productPriceHistory.service";
// import { Types } from "mongoose";

const getAllStocks = async (
  filters: IFilterOption,
  paginationOptions: IPaginationOptions
) => {
  const { searchTerm, ...filterData } = filters;

  const searchFields = ["supplier_id", "product_id", "stock_manage_status"];

  const andCondition = [];

  // Search term condition
  if (searchTerm) {
    andCondition.push({
      $or: searchFields.map((field) => ({
        [field]: { $regex: searchTerm, $options: "i" },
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

    .populate("product_id", { _id: 0, __v: 0 })
    .populate("created_by", { _id: 0, __v: 0 })
    .sort({ ...sortConditions, createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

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

const updateStock = async (
  id: string,
  payload: IStockPayload
  // user_id: string
) => {
  const exist = await Stock.findById(id);

  if (!exist) {
    throw new ApiError(httpStatus.NOT_FOUND, "Stoke Model");
  }
  const updatedStock = await Stock.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });

  if (!updatedStock) {
    throw new ApiError(httpStatus.NOT_FOUND, "Stock not found");
  }
  if (payload.selling_price !== exist.selling_price) {
    // createPriceHistory(
    //   {
    //     product_id: new Types.ObjectId(id),
    //     price_update_updated_by: user_id,
    //     product_updated_price: product?.selling_price || 0,
    //     product_previous_price: 0,
    //     product_quantity: parsedData.product_quantity,
    //   }
    //   // session
    // );
  }

  return;
};

const deleteStock = async (id: string) => {
  const deletedStock = await Stock.findByIdAndDelete(id);

  if (!deletedStock) {
    throw new ApiError(httpStatus.NOT_FOUND, "Stock not found");
  }

  return;
};

export const StockService = {
  getAllStocks,
  getSingleStock,
  updateStock,
  deleteStock,
};
