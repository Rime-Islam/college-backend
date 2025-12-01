import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../../../shared/catchAsync";
import sendResponse from "../../../../shared/sendResponse";
import pick from "../../../../shared/pick";
import { paginationFields } from "../../../../constants/paginationConst";
import { ExpenseService } from "./expense.service";
import { IExpensePayload } from "./expense.interface";
import { Types } from "mongoose";
import ApiError from "../../../../errors/ApiError";

// Create Expense
const createExpense = catchAsync(async (req: Request, res: Response) => {
  const data: IExpensePayload & {
    payment_by: "cash" | "bank";
    bank_id: Types.ObjectId;
    payment_note: string;
  } = {
    expense_title: req.body.expense_title,
    expense_date: req.body.expense_date,
    expense_category: req.body.expense_category,
    expense_amount: req.body.expense_amount,
    expense_note: "Expense: " + req.body.expense_note,
    damage_goods_quantity: req.body.damage_goods_quantity,
    expense_item_type: req.body.expense_item_type,
    expense_item_id: req.body.expense_item_id,
    created_by: req.user?.id || req.body.created_by,
    payment_by: req.body.payment_by,
    bank_id: req.body.bank_id,
    payment_note: req.body.payment_note,
  };
console.log(data)
  // VALIDATE payment_by
  if (data.payment_by !== "cash" && data.payment_by !== "bank") {
    throw new ApiError(
      400,
      "Invalid payment method — must be 'cash' or 'bank'"
    );
  }

  // If BANK selected, bank_id must be valid string/ObjectId
  if (data.payment_by === "bank" && !data.bank_id) {
    throw new ApiError(400, "Bank payment requires a valid bank_id");
  }

  // If CASH selected, bank_id must NOT exist
  if (data.payment_by === "cash" && data.bank_id) {
    throw new ApiError(400, "Cash payment should not include bank_id");
  }

  const result = await ExpenseService.createExpense(data);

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
    "expense_date",
    "expense_product_name",
    "category_id",
    "payment_method",
    "expense_item_type",
    "expense_title",
    "searchTerm",
    "expense_category",
    "expense_item_id",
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
  const data = {
    ...(req.body.expense_title && { expense_title: req.body.expense_title }),
    ...(req.body.expense_amount && { expense_amount: req.body.expense_amount }),
    ...(req.body.expense_note && { expense_note: req.body.expense_note }),
    // ...(req.body.damage_goods_quantity && {
    //   damage_goods_quantity: req.body.damage_goods_quantity,
    // }),
    /* 
    #Note: damage_goods_quantity cannot be change
    
    */
  };
  const result = await ExpenseService.updateExpense(req.params.id, data);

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
