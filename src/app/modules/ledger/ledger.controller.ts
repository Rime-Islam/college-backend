import { Request, Response } from "express";
import httpStatus from "http-status";
import { LedgerService } from "./ledger.service";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import pick from "../../../shared/pick";
import { paginationFields } from "../../../constants/paginationConst";






// Get All Ledgers
const getAllLedgers = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, [
    "ledger_category",
    "payment_by",
    "search_term",
  ]);

  const paginationOptions = pick(req.query, paginationFields);

  const result = await LedgerService.getAllLedgers(filters, paginationOptions);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Ledgers fetched successfully",
    meta: result.meta,
    data: result.data,
  });
});

// Get Single Ledger
const getSingleLedger = catchAsync(async (req: Request, res: Response) => {
  const result = await LedgerService.getSingleLedger(req.params.id);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Ledger fetched successfully",
    data: result,
  });
});

// Delete Ledger
const deleteLedger = catchAsync(async (req: Request, res: Response) => {
  const result = await LedgerService.deleteLedger(req.params.id);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Ledger deleted successfully",
    data: result,
  });
});

export const LedgerController = {
  getAllLedgers,
  getSingleLedger,
  deleteLedger
};
