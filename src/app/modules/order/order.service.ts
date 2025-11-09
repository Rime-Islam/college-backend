import httpStatus from "http-status";
import { IFilterOption, IOrder } from "./order.interface";
import { OrderModel } from "./order.model";
import ApiError from "../../../errors/ApiError";
import { SortOrder } from "mongoose";
import { paginationHelper } from "../../../helpers/paginationHelper";
import { IPaginationOptions } from "../../../interfaces/paginationType";
import { generateOrderId } from "./order.utils";

const createOrder = async (data: IOrder) => {
  const orderId = generateOrderId();

  const orderIdExists = await OrderModel.findOne({ orderId });
  if (orderIdExists) {
    throw new ApiError(httpStatus.CONFLICT, "Order ID already exists. Please try again.");
  }

  const orderPayload = {
    ...data,
    orderId
  };

  const order = await OrderModel.create(orderPayload);
  if (!order) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Failed to create order");
  }

  return order;
};


const getAllOrders = async (
  filters: IFilterOption,
  paginationOptions: IPaginationOptions
) => {
  const { searchTerm, ...filterData } = filters;

  const searchFields = ["orderId", "paymentMethod"];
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
  if (Object.keys(filterData).length) {
    andCondition.push({
      $and: Object.entries(filterData).map(([field, value]) => ({
        [field]: value,
      })),
    });
  }

  const whereCondition = andCondition.length > 0 ? { $and: andCondition } : {};

  const { page, limit, skip, sortBy, sortOrder } =
    paginationHelper.calculatePagination(paginationOptions);

  const sortConditions: { [key: string]: SortOrder } = {};
  if (sortBy && sortOrder) {
    sortConditions[sortBy] = sortOrder;
  }

  const data = await OrderModel.find(whereCondition)
    .sort(sortConditions)
    .skip(skip)
    .limit(limit);

  const total = await OrderModel.countDocuments(whereCondition);

  return {
    meta: { page, limit, total },
    data,
  };
};

const getSingleOrder = async (id: string) => {
  const order = await OrderModel.findById(id);
  if (!order) {
    throw new ApiError(httpStatus.NOT_FOUND, "Order not found");
  }
  return order;
};

const updateOrder = async (id: string, payload: Partial<IOrder>) => {
  const updatedOrder = await OrderModel.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });

  if (!updatedOrder) {
    throw new ApiError(httpStatus.NOT_FOUND, "Order not found");
  }
  return updatedOrder;
};

const deleteOrder = async (id: string) => {
  const deletedOrder = await OrderModel.findByIdAndDelete(id);
  if (!deletedOrder) {
    throw new ApiError(httpStatus.NOT_FOUND, "Order not found");
  }
  return deletedOrder;
};

export const OrderService = {
  createOrder,
  getAllOrders,
  getSingleOrder,
  updateOrder,
  deleteOrder,
};
