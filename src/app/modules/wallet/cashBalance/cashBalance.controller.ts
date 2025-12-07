import { Request, Response } from "express";
import httpStatus from "http-status";
import { CashBalanceService } from "./cashBalance.service";
import catchAsync from "../../../../shared/catchAsync";
import sendResponse from "../../../../shared/sendResponse";
import ApiError from "../../../../errors/ApiError";

//  Create Cash Balance (only once)
const createCashBalance = catchAsync(async (req: Request, res: Response) => {
  req.body.updated_by = "692a7a6f6835b9f0ab24782f";
  const result = await CashBalanceService.createCashBalance({
    add_remove_balance: req.body.add_remove_balance,
    updated_by: req.body.updated_by,
  });

  sendResponse(res, {
    status_code: httpStatus.CREATED,
    success: true,
    message: "Cash balance initialized successfully",
    data: result,
  });
});

//  Get Cash Balance
const getCashBalance = catchAsync(async (req: Request, res: Response) => {
  const result = await CashBalanceService.getCashBalance();

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Cash balance fetched successfully",
    data: result,
  });
});

//   Update Cash Balance
// const updateCashBalance = catchAsync(async (req: Request, res: Response) => {
//   const result = await CashBalanceService.updateCashBalance(req.body);

//   sendResponse(res, {
//     status_code: httpStatus.OK,
//     success: true,
//     message: "Cash balance updated successfully",
//     data: result,
//   });
// });

//   Increase or Decrease Cash Balance
const changeCashBalance = catchAsync(async (req: Request, res: Response) => {
  const { add_remove_balance, balance_note } = req.body;

  if (!balance_note && typeof balance_note === "string") {
    throw new ApiError(400, "Balance note is required and must be string");
  }

  if (typeof add_remove_balance !== "number") {
    throw new ApiError(400, "Balance must be a valid number!");
  }

  const result = await CashBalanceService.changeBalance(req.body);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Cash balance updated successfully",
    data: result,
  });
});
const changeCashBalanceToBank = catchAsync(
  async (req: Request, res: Response) => {
    const { add_remove_balance, balance_note } = req.body;
    req.body.updated_by = "692846662edfd869eb6985da";
    // if (balance_type !== "add" && balance_type !== "deduct") {
    //   throw new ApiError(400, "balance_type must be either 'add' or 'deduct'");
    // }
    if (!balance_note && typeof balance_note === "string") {
      throw new ApiError(400, "Balance note is required and must be string");
    }

    if (typeof add_remove_balance !== "number") {
      throw new ApiError(400, "Balance must be a valid number!");
    }
    if (!req.body.updated_by) {
      throw new ApiError(400, "User Must Be login!");
    }

    const result = await CashBalanceService.changeCashBalanceToBank(req.body);

    sendResponse(res, {
      status_code: httpStatus.OK,
      success: true,
      message: "Cash balance updated successfully",
      data: result,
    });
  }
);
const balanceHistory = catchAsync(async (req: Request, res: Response) => {
  const result = await CashBalanceService.balanceHistory();

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Cash balance history get successfully",
    data: result,
  });
});

export const CashBalanceController = {
  createCashBalance,
  getCashBalance,
  // updateCashBalance,
  changeCashBalanceToBank,
  changeCashBalance,
  balanceHistory,
};
