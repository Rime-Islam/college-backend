import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../../../shared/catchAsync";
import sendResponse from "../../../../shared/sendResponse";
import { BankBalanceService } from "./bankBalance.service";
import pick from "../../../../shared/pick";
import { paginationFields } from "../../../../constants/paginationConst";

import ApiError from "../../../../errors/ApiError";
import { IBankBalance } from "./bankBalance.interface";
import { IWalletParams } from "../wallet.service";

// Create a new bank account
const createBankBalance = catchAsync(async (req: Request, res: Response) => {
  const data: IBankBalance & IWalletParams = {
    ...req.body,
    updated_by: "692816a18d111537f71e7a91", //note: updated_by from authorize user
  };

  const result = await BankBalanceService.createBankBalance(data);

  sendResponse(res, {
    status_code: httpStatus.CREATED,
    success: true,
    message: "Bank account created successfully",
    data: result,
  });
});

const balanceHistory = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, [
    "balance_type",
    "balance_note",
    "searchTerm",
  ]);
  const paginationOptions = pick(req.query, paginationFields);

  const result = await BankBalanceService.balanceHistory(
    filters,
    paginationOptions
  );

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Bank balance history get successfully",
    data: result,
  });
});

const update_status = catchAsync(async (req: Request, res: Response) => {
 

  const result = await BankBalanceService.update_status(req.params.bank_id);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Bank status update successfully",
    data: result,
  });
});
const balanceHistoryById = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, [
    "balance_type",
    "balance_note",
    "searchTerm",
  ]);
  const paginationOptions = pick(req.query, paginationFields);
  const result = await BankBalanceService.balanceHistoryById(
    req.params.bank_id,
    filters,
    paginationOptions
  );

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Bank balance history get successfully",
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
  const { add_remove_balance, balance_note, bank_id, balance_type } = req.body;

  if (!bank_id) {
    throw new ApiError(400, "Bank account ID is required!");
  }
  if (balance_type !== "add" && balance_type !== "deduct") {
    throw new ApiError(400, "balance_type must be either 'add' or 'deduct'");
  }
  if (typeof add_remove_balance !== "number") {
    throw new Error("new_balance must be a number");
  }
  if (!add_remove_balance || add_remove_balance <= 0) {
    throw new ApiError(400, "Transfer amount must be a positive number");
  }

  if (!balance_note) {
    throw new ApiError(400, "Payment note is required!");
  }

  const result = await BankBalanceService.updateBalance(req.body);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Bank balance updated successfully",
    data: result,
  });
});

// Change ONLY the balance
const balanceTransferToBank = catchAsync(
  async (req: Request, res: Response) => {
    const {
      add_remove_balance,
      balance_note,
      from_bank_id,
      to_bank_id,
      balance_type,
    } = req.body;

    // Validate IDs
    if (!from_bank_id) {
      throw new ApiError(
        400,
        "Sender bank account (from_bank_id) is required!"
      );
    }

    if (!to_bank_id) {
      throw new ApiError(
        400,
        "Receiver bank account (to_bank_id) is required!"
      );
    }

    if (balance_type !== "add" && balance_type !== "deduct") {
      throw new ApiError(400, "balance_type must be either 'add' or 'deduct'");
    }

    if (!balance_note || typeof balance_note !== "string") {
      throw new ApiError(400, "Payment note is required and must be a string");
    }

    if (!add_remove_balance || add_remove_balance <= 0) {
      throw new ApiError(400, "Transfer amount must be a positive number");
    }

    const result = await BankBalanceService.balanceTransferToBank(req.body);

    sendResponse(res, {
      status_code: httpStatus.OK,
      success: true,
      message: "Bank-to-bank balance transfer successful",
      data: result,
    });
  }
);

// Change ONLY the balance
const balanceTransferToCash = catchAsync(
  async (req: Request, res: Response) => {
    const { add_remove_balance, balance_note, bank_id } = req.body;

    if (!bank_id) {
      throw new ApiError(
        400,
        "Receiver bank account (to_bank_id) is required!"
      );
    }

    if (!balance_note || typeof balance_note !== "string") {
      throw new ApiError(400, "Payment note is required and must be a string");
    }

    if (!add_remove_balance || add_remove_balance <= 0) {
      throw new ApiError(400, "Transfer amount must be a positive number");
    }

    const result = await BankBalanceService.balanceTransferToCash(req.body);

    sendResponse(res, {
      status_code: httpStatus.OK,
      success: true,
      message: "Bank-to-cash balance transfer successful",
      data: result,
    });
  }
);

export const BankBalanceController = {
  createBankBalance,
  update_status,
  getAllBankBalances,
  getSingleBankBalance,
  updateInfoBankBalance,
  changeBankBalance,
  balanceHistory,
  balanceTransferToBank,
  balanceHistoryById,
  balanceTransferToCash,
};
