import httpStatus from "http-status";
import { IOrder } from "./order.interface";
import { OrderModel } from "./order.model";
import ApiError from "../../../errors/ApiError";

const createOrder = async (data: IOrder) => {
  const order = await OrderModel.create(data);
  if (!order) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Failed to create order");
  }
  return order;
};

const getAllOrders = async () => {
  const orders = await OrderModel.find().sort({ createdAt: -1 });
  return orders;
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
