import catchAsync from "../../../shared/catchAsync";
import pick from "../../../shared/pick";
import sendResponse from "../../../shared/sendResponse";
import { Request, Response } from "express";
import httpStatus from "http-status";
import { paginationFields } from "../../../constants/paginationConst";
import { CustomerService } from "./customer.service";
import ApiError from "../../../errors/ApiError";
import { HttpStatusCode } from "axios";

// Create Customer
const createCustomer = catchAsync(async (req: Request, res: Response) => {
  if (!req?.user?.id) {
    throw new ApiError(
      HttpStatusCode.Unauthorized,
      "Customer registration failed. Login first."
    );
  }

  req.body.customer_created_by = req.user.id;

  const result = await CustomerService.createCustomer(req.body);

  sendResponse(res, {
    status_code: httpStatus.CREATED,
    success: true,
    message: "Customer created successfully",
    data: result,
  });
});

// Get All Customers
const getAllCustomers = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, [
    "customer_name",
    "customer_phone",
    "searchTerm",
  ]);
  const paginationOptions = pick(req.query, paginationFields);

  const result = await CustomerService.getAllCustomers(
    filters,
    paginationOptions
  );

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Customers fetched successfully",
    meta: result.meta,
    data: result.data,
  });
});

// Get Single Customer
const getSingleCustomer = catchAsync(async (req: Request, res: Response) => {
  const result = await CustomerService.getSingleCustomer(req.params.id);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Customer fetched successfully",
    data: result,
  });
});

// Update Customer
const updateCustomer = catchAsync(async (req: Request, res: Response) => {
  const result = await CustomerService.updateCustomer(req.params.id, req.body);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Customer updated successfully",
    data: result,
  });
});

// Delete Customer
const deleteCustomer = catchAsync(async (req: Request, res: Response) => {
  await CustomerService.deleteCustomer(req.params.id);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Customer deleted successfully",
    data: "",
  });
});

const getAllExpensesByCustomerId = catchAsync(async (req: Request, res: Response) => {
  const { customerId } = req.params;

  const filters = pick(req.query, [
    "expense_title",
    "expense_category_id",
    "payment_method",
    "bank_id",
    "searchTerm",
  ]);
  
  const paginationOptions = pick(req.query, paginationFields);

  const result = await CustomerService.getAllExpensesByCustomerId(
    customerId,
    filters,
    paginationOptions
  );

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Customer expenses fetched successfully",
    meta: result.meta,
    data: result.data,
  });
});

export const CustomerController = {
  createCustomer,
  getAllCustomers,
  getSingleCustomer,
  updateCustomer,
  deleteCustomer,
  getAllExpensesByCustomerId
};
