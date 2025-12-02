import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../../../shared/catchAsync";
import sendResponse from "../../../../shared/sendResponse";
import { BankBalanceService } from "./bankBalance.service";
import pick from "../../../../shared/pick";
import { paginationFields } from "../../../../constants/paginationConst";
import mongoose from "mongoose";
import ApiError from "../../../../errors/ApiError";

// Create a new bank account
const createBankBalance = catchAsync(async (req: Request, res: Response) => {
  const result = await BankBalanceService.createBankBalance(req.body);

  sendResponse(res, {
    status_code: httpStatus.CREATED,
    success: true,
    message: "Bank account created successfully",
    data: result,
  });
});

// Get all bank accounts
const getAllBankBalances = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, ["account_name", "bank_name", "searchTerm"]);
  const paginationOptions = pick(req.query, paginationFields);
  
  const result = await BankBalanceService.getAllBankBalances(
    filters,
    paginationOptions
  );
  
  console.log(result.data)
  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Bank accounts fetched successfully",
    meta: result.meta,
    data: result.data,
  });
});

// Get single account
const getSingleBankBalance = catchAsync(async (req: Request, res: Response) => {
  const result = await BankBalanceService.getSingleBankBalance(req.params.id);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Bank account fetched successfully",
    data: result,
  });
});

// Update account info (NOT balance)
const updateInfoBankBalance = catchAsync(
  async (req: Request, res: Response) => {
    const result = await BankBalanceService.updateInfoBankBalance(
      req.params.id,
      req.body
    );

    sendResponse(res, {
      status_code: httpStatus.OK,
      success: true,
      message: "Account Info updated successfully",
      data: result,
    });
  }
);

// Change ONLY the balance
const changeBankBalance = catchAsync(async (req: Request, res: Response) => {
  const { id, new_balance } = req.body;

  if (!id || !mongoose.Types.ObjectId.isValid(id)) {
    throw new ApiError(400, "Bank account ID is required!");
  }
  if (typeof new_balance !== "number") {
    throw new Error("new_balance must be a number");
  }

  const result = await BankBalanceService.updateBalance(id, new_balance);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Bank balance updated successfully",
    data: result,
  });
});

export const BankBalanceController = {
  createBankBalance,
  getAllBankBalances,
  getSingleBankBalance,
  updateInfoBankBalance,
  changeBankBalance,
};
