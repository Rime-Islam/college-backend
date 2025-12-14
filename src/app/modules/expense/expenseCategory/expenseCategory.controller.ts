import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../../../shared/catchAsync";
import sendResponse from "../../../../shared/sendResponse";
import pick from "../../../../shared/pick";
import { paginationFields } from "../../../../constants/paginationConst";
import { ExpenseCategoryService } from "./expenseCategory.service";

// Create Expense Category
const createExpenseCategory = catchAsync(
  async (req: Request, res: Response) => {
    console.log(req.body);
    const result = await ExpenseCategoryService.createExpenseCategory(req.body);

    sendResponse(res, {
      status_code: httpStatus.CREATED,
      success: true,
      message: "Expense category created successfully",
      data: result,
    });
  }
);

// Get All Expense Categories
const getAllExpenseCategories = catchAsync(
  async (req: Request, res: Response) => {
    console.log(req.query);
    const filters = pick(req.query, ["searchTerm"]);
    const paginationOptions = pick(req.query, paginationFields);

    const result = await ExpenseCategoryService.getAllExpenseCategories(
      filters,
      paginationOptions
    );

    sendResponse(res, {
      status_code: httpStatus.OK,
      success: true,
      message: "Expense categories fetched successfully",
      meta: result.meta,
      data: result.data,
    });
  }
);

// Get Single Expense Category
const getSingleExpenseCategory = catchAsync(
  async (req: Request, res: Response) => {
    const result = await ExpenseCategoryService.getSingleExpenseCategory(
      req.params.id
    );

    sendResponse(res, {
      status_code: httpStatus.OK,
      success: true,
      message: "Expense category fetched successfully",
      data: result,
    });
  }
);

// Update Expense Category
const updateExpenseCategory = catchAsync(
  async (req: Request, res: Response) => {
    const result = await ExpenseCategoryService.updateExpenseCategory(
      req.params.id,
      req.body
    );

    sendResponse(res, {
      status_code: httpStatus.OK,
      success: true,
      message: "Expense category updated successfully",
      data: result,
    });
  }
);

// Delete Expense Category
const deleteExpenseCategory = catchAsync(
  async (req: Request, res: Response) => {
    console.log(req.body, req.params);
    await ExpenseCategoryService.deleteExpenseCategory(req.params.id);

    sendResponse(res, {
      status_code: httpStatus.OK,
      success: true,
      message: "Expense category deleted successfully",
      data: "",
    });
  }
);

export const ExpenseCategoryController = {
  createExpenseCategory,
  getAllExpenseCategories,
  getSingleExpenseCategory,
  updateExpenseCategory,
  deleteExpenseCategory,
};
