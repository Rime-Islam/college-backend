import httpStatus from "http-status";
import { SortOrder } from "mongoose";
import ApiError from "../../../errors/ApiError";
import { paginationHelper } from "../../../helpers/paginationHelper";
import { IPaginationOptions } from "../../../interfaces/paginationType";
import { IFilterOption, IOrder, IOrderPayload } from "./order.interface";
import { OrderModel } from "./order.model";

const createOrder = async (data: IOrder) => {
  const orderIdExists = await OrderModel.findOne({ order_id: data.order_id });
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
  const { search_term, ...filterData } = filters;

  const searchFields = [
    "order_id",
    "customer_name",
    "customer_phone",
    "customer_address",
  ];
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

  const sortConditions: { [key: string]: SortOrder } = {};
  if (sort_by && sort_order) {
    sortConditions[sort_by] = sort_order;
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
    payload.discount_type === "percentage" &&
    payload.discount_percentage !== undefined
  ) {
    updateOperations.$unset = { discount_amount: "" };
  } else if (
    payload.discount_type === "amount" &&
    payload.discount_amount !== undefined
  ) {
    updateOperations.$unset = { discount_percentage: "" };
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
