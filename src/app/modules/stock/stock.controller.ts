import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import pick from "../../../shared/pick";
import { paginationFields } from "../../../constants/paginationConst";
import { StockService } from "./stock.service";

// Create Stock
const createStock = catchAsync(async (req: Request, res: Response) => {
  const result = await StockService.createStock(req.body);

  sendResponse(res, {
    status_code: httpStatus.CREATED,
    success: true,
    message: "Stock created successfully",
    data: result,
  });
});

// Get All Stocks
const getAllStocks = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, ["supplier_id", "product_id", "stock_manage_status"]);
  const paginationOptions = pick(req.query, paginationFields);

  const result = await StockService.getAllStocks(filters, paginationOptions);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Stocks fetched successfully",
    meta: result.meta,
    data: result.data,
  });
});

// Get Single Stock
const getSingleStock = catchAsync(async (req: Request, res: Response) => {
  const result = await StockService.getSingleStock(req?.params?.id);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Stock fetched successfully",
    data: result,
  });
});

// Update Stock
const updateStock = catchAsync(async (req: Request, res: Response) => {
  const result = await StockService.updateStock(req?.params?.id, req.body);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Stock updated successfully",
    data: result,
  });
});

// Delete Stock
const deleteStock = catchAsync(async (req: Request, res: Response) => {
  await StockService.deleteStock(req?.params?.id);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Stock deleted successfully",
    data: '',
  });
});

export const StockController = {
  createStock,
  getAllStocks,
  getSingleStock,
  updateStock,
  deleteStock,
};
