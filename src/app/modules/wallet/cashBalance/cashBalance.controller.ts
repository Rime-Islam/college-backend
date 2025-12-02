import { Request, Response } from "express";
import httpStatus from "http-status";
import { CashBalanceService } from "./cashBalance.service";
import catchAsync from "../../../../shared/catchAsync";
import sendResponse from "../../../../shared/sendResponse";
import ApiError from "../../../../errors/ApiError";

//  Create Cash Balance (only once)
const createCashBalance = catchAsync(async (req: Request, res: Response) => {
  const result = await CashBalanceService.createCashBalance(req.body);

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
  const { new_balance } = req.body; 


  if (!new_balance && new_balance !== 0) {
    throw new ApiError(400, "Balance value is required!");
  }

  if (typeof new_balance !== "number") {
    throw new ApiError(400, "Balance must be a valid number!");
  }

  const result = await CashBalanceService.changeBalance(new_balance);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Cash balance updated successfully",
    data: result,
  });
});const balanceHistory = catchAsync(async (req: Request, res: Response) => {
   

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
  changeCashBalance,
  balanceHistory
};
