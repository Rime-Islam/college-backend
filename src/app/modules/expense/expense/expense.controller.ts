import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../../../shared/catchAsync";
import sendResponse from "../../../../shared/sendResponse";
import pick from "../../../../shared/pick";
import { paginationFields } from "../../../../constants/paginationConst";
import { ExpenseService } from "./expense.service";

// Create Expense
const createExpense = catchAsync(async (req: Request, res: Response) => {
  const result = await ExpenseService.createExpense(req.body);

  sendResponse(res, {
    status_code: httpStatus.CREATED,
    success: true,
    message: "Expense created successfully",
    data: result,
  });
});

// Get All Expenses
const getAllExpenses = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, [
    "title",
    "categoryId",
    "payment_method",
    "search_term",
  ]);

  const paginationOptions = pick(req.query, paginationFields);

  const result = await ExpenseService.getAllExpenses(
    filters,
    paginationOptions
  );

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Expenses fetched successfully",
    meta: result.meta,
    data: result.data,
  });
});

// Get Single Expense
const getSingleExpense = catchAsync(async (req: Request, res: Response) => {
  const result = await ExpenseService.getSingleExpense(req.params.id);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Expense fetched successfully",
    data: result,
  });
});

// Update Expense
const updateExpense = catchAsync(async (req: Request, res: Response) => {
  const result = await ExpenseService.updateExpense(req.params.id, req.body);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Expense updated successfully",
    data: result,
  });
});

// Delete Expense
const deleteExpense = catchAsync(async (req: Request, res: Response) => {
  await ExpenseService.deleteExpense(req.params.id);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Expense deleted successfully",
    data: "",
  });
});

export const ExpenseController = {
  createExpense,
  getAllExpenses,
  getSingleExpense,
  updateExpense,
  deleteExpense,
};
