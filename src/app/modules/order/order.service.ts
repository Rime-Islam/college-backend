import httpStatus from "http-status";
import { SortOrder } from "mongoose";
import ApiError from "../../../errors/ApiError";
import { paginationHelper } from "../../../helpers/paginationHelper";
import { IPaginationOptions } from "../../../interfaces/paginationType";
import { IFilterOption, IOrder, IOrderPayload } from "./order.interface";
import { OrderModel } from "./order.model";

const createOrder = async (data: IOrder) => {
  const orderIdExists = await OrderModel.findOne({ orderId: data.orderId });
  if (orderIdExists) {
    throw new ApiError(
      httpStatus.CONFLICT,
      "Order ID already exists. Please try again."
    );
  }

  const order = await OrderModel.create(data);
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

  const searchFields = [
    "orderId",
    "customerName",
    "customerPhone",
    "customerAddress",
  ];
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
    .sort({
      ...sortConditions,
      createdAt: -1,
    })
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

const updateOrder = async (id: string, payload: IOrderPayload) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const updateOperations: any = { $set: {} };

  Object.keys(payload).forEach((key) => {
    if (payload[key as keyof IOrder] !== undefined) {
      updateOperations.$set[key] = payload[key as keyof IOrder];
    }
  });

  if (
    payload.discountType === "percentage" &&
    payload.discountPercentage !== undefined
  ) {
    updateOperations.$unset = { discountAmount: "" };
  } else if (
    payload.discountType === "amount" &&
    payload.discountAmount !== undefined
  ) {
    updateOperations.$unset = { discountPercentage: "" };
  }

  const updatedOrder = await OrderModel.findByIdAndUpdate(
    id,
    updateOperations,
    {
      new: true,
      runValidators: true,
    }
  );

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
