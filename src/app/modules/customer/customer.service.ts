import { SortOrder } from "mongoose";
import ApiError from "../../../errors/ApiError";
import { paginationHelper } from "../../../helpers/paginationHelper";
import { IPaginationOptions } from "../../../interfaces/paginationType";
import httpStatus from "http-status";
import { ICustomer } from "./customer.interface";
import { CustomerModel } from "./customer.model";
import { IFilterOption } from "../orders/order/order.interface";
import { Expense } from "../expense/expense/expense.model";

const createCustomer = async (data: ICustomer) => {
  const existPhone = await CustomerModel.findOne({
    customer_phone: data.customer_phone,
  });
  if (existPhone) {
    throw new ApiError(httpStatus.CONFLICT, "This phone number already exists");
  }

  const customer = await CustomerModel.create(data);
  if (!customer) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Failed to create customer");
  }

  return customer;
};

const getAllCustomers = async (
  filters: IFilterOption,
  paginationOptions: IPaginationOptions
) => {
  const { searchTerm, ...filterData } = filters;

  const searchFields = ["customer_name", "customer_phone"];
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

  const whereCondition = andCondition.length > 0 ? { $and: andCondition } : {};

  const { page, limit, skip, sort_by, sort_order } =
    paginationHelper.calculatePagination(paginationOptions);

  const sortCondition: { [key: string]: SortOrder } = {};
  if (sort_by && sort_order) sortCondition[sort_by] = sort_order;

  const data = await CustomerModel.find(whereCondition, { __v: 0 })
    .sort({ ...sortCondition, createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await CustomerModel.countDocuments(whereCondition);

  return {
    meta: { page, limit, total },
    data,
  };
};

const getSingleCustomer = async (id: string) => {
  const customer = await CustomerModel.findById(id, { __v: 0 });

  if (!customer) {
    throw new ApiError(httpStatus.NOT_FOUND, "Customer not found");
  }

  return customer;
};

const updateCustomer = async (id: string, payload: Partial<ICustomer>) => {
  if (payload.customer_phone) {
    const existPhone = await CustomerModel.findOne({
      customer_phone: payload.customer_phone,
      _id: { $ne: id },
    });
    if (existPhone) {
      throw new ApiError(
        httpStatus.CONFLICT,
        "This phone number already exists"
      );
    }
  }

  if (payload.customer_name) {
    const existName = await CustomerModel.findOne({
      customer_name: payload.customer_name,
      _id: { $ne: id },
    });
    if (existName) {
      throw new ApiError(
        httpStatus.CONFLICT,
        "Customer with this name already exists"
      );
    }
  }

  const updated = await CustomerModel.findByIdAndUpdate(
    id,
    { $set: payload },
    { new: true, runValidators: true }
  );

  if (!updated) {
    throw new ApiError(httpStatus.NOT_FOUND, "Customer not found");
  }

  return updated;
};

const deleteCustomer = async (id: string) => {
  const deleted = await CustomerModel.findByIdAndDelete(id);
  if (!deleted) {
    throw new ApiError(httpStatus.NOT_FOUND, "Customer not found");
  }
  return deleted;
};

const getAllExpensesByCustomerId = async (
  customerId: string,
  filters: IFilterOption,
  paginationOptions: IPaginationOptions
) => {
  const { searchTerm, ...filterData } = filters;

  const searchFields = ["expense_title", "expense_note"];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const andCondition: any[] = [];

  // Add customer ID filter
  andCondition.push({ expense_customer_id: customerId });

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

  const data = await Expense.find(whereCondition, { __v: 0 })
    .populate('expense_customer_id')
    .populate('bank_id')
    .sort({ ...sortCondition, expense_date: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Expense.countDocuments(whereCondition);

  return {
    meta: { page, limit, total },
    data,
  };
};

export const CustomerService = {
  createCustomer,
  getAllCustomers,
  getSingleCustomer,
  updateCustomer,
  deleteCustomer,
  getAllExpensesByCustomerId,
};
