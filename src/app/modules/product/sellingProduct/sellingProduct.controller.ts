import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../../../shared/catchAsync";
import sendResponse from "../../../../shared/sendResponse";
import pick from "../../../../shared/pick";
import { paginationFields } from "../../../../constants/paginationConst";
import { SellingProductService } from "./sellingProduct.service";

const createSellingProduct = catchAsync(async (req: Request, res: Response) => {
  const result = await SellingProductService.createSellingProduct(req.body);

  sendResponse(res, {
    status_code: httpStatus.CREATED,
    success: true,
    message: "Selling product created successfully",
    data: result,
  });
});

const getAllSellingProducts = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, ["product_id", "search_term"]);
  const paginationOptions = pick(req.query, paginationFields);

  const result = await SellingProductService.getAllSellingProducts(
    filters,
    paginationOptions
  );

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Selling products fetched successfully",
    meta: result.meta,
    data: result.data,
  });
});

const getSingleSellingProduct = catchAsync(
  async (req: Request, res: Response) => {
    const result = await SellingProductService.getSingleSellingProduct(
      req.params.id
    );

    sendResponse(res, {
      status_code: httpStatus.OK,
      success: true,
      message: "Selling product fetched successfully",
      data: result,
    });
  }
);

const updateSellingProduct = catchAsync(async (req: Request, res: Response) => {
  const result = await SellingProductService.updateSellingProduct(
    req.params.id,
    req.body
  );

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Selling product updated successfully",
    data: result,
  });
});

const deleteSellingProduct = catchAsync(async (req: Request, res: Response) => {
  await SellingProductService.deleteSellingProduct(req.params.id);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Selling product deleted successfully",
    data: "",
  });
});

export const SellingProductController = {
  createSellingProduct,
  getAllSellingProducts,
  getSingleSellingProduct,
  updateSellingProduct,
  deleteSellingProduct,
};
