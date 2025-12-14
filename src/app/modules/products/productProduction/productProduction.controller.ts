import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../../../shared/catchAsync";
import ApiError from "../../../../errors/ApiError";
import { HttpStatusCode } from "axios";
import sendResponse from "../../../../shared/sendResponse";
import { ProductProductionService } from "./productProduction.service";
import pick from "../../../../shared/pick";
import { paginationFields } from "../../../../constants/paginationConst";

const createProductProduction = catchAsync(
  async (req: Request, res: Response) => {
    if (!req.user?.id) {
      throw new ApiError(
        HttpStatusCode.Unauthorized,
        "Unauthorized — login required to create purchase."
      );
    }

    const productionData = req.body;
    const result = await ProductProductionService.createProductionProduct(
      productionData
    );

    sendResponse(res, {
      status_code: httpStatus.CREATED,
      success: true,
      message: "Purchase created successfully",
      data: result,
    });
  }
);

const getAllProductProduction = catchAsync(
  async (req: Request, res: Response) => {
    const filters = pick(req.query, ["product_id", "searchTerm"]);
    const paginationOptions = pick(req.query, paginationFields);

    const result = await ProductProductionService.getAllProductProduction(
      filters,
      paginationOptions
    );

    sendResponse(res, {
      status_code: httpStatus.OK,
      success: true,
      message: "Purchases fetched successfully",
      meta: result.meta,
      data: result.data,
    });
  }
);

const geProductionByProductId = catchAsync(
  async (req: Request, res: Response) => {
    const { productId } = req.params;
    const result = await ProductProductionService.getProductById(productId);
    sendResponse(res, {
      status_code: httpStatus.OK,
      success: true,
      message: "Products fetched successfully",
      data: result,
    });
  }
);

const getProductionForDamageGoods = catchAsync(
  async (req: Request, res: Response) => {
    const { productId } = req.params;
    const result = await ProductProductionService.getProductForDamageGoods(productId);
    sendResponse(res, {
      status_code: httpStatus.OK,
      success: true,
      message: "Products fetched successfully",
      data: result,
    });
  }
);

export const ProductProductionController = {
  createProductProduction,
  getAllProductProduction,
  geProductionByProductId,
  getProductionForDamageGoods,
};
