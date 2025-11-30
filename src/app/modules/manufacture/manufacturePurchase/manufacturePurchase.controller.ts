import catchAsync from "../../../../shared/catchAsync";
import sendResponse from "../../../../shared/sendResponse";
import httpStatus from "http-status";
import { manufacturePurchaseService } from "./manufacturePurchase.service";
import { IManufacturePurchasePayload } from "./manufacturePurchase.interface";
import { Request, Response } from "express";
import { paginationFields } from "../../../../constants/paginationConst";
import pick from "../../../../shared/pick";
import ApiError from "../../../../errors/ApiError";
import { HttpStatusCode } from "axios";

const createPurchase = catchAsync(async (req: Request, res: Response) => {
 
  if (!req.user?.id) {
    throw new ApiError(
      HttpStatusCode.Unauthorized,
      "Unauthorized — login required to create purchase."
    );
  }

  const materialData: IManufacturePurchasePayload = req.body;

  await manufacturePurchaseService.createPurchase({
    ...materialData,
    auth_user_id: req.user.id,
  });

  sendResponse(res, {
    status_code: httpStatus.CREATED,
    success: true,
    message: "Purchase created successfully",
    data: "",
  });
});

// Get All Purchases
const getAllPurchases = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, [
    "material_id",
    "supplier_id",
    "search_term",
  ]);
  const paginationOptions = pick(req.query, paginationFields);

  const result = await manufacturePurchaseService.getAllPurchases(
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
});

// Get Single Purchase
const getSinglePurchase = catchAsync(async (req: Request, res: Response) => {
  const result = await manufacturePurchaseService.getSinglePurchase(
    req.params.id
  );

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Purchase fetched successfully",
    data: result,
  });
});

// Update Purchase
const updatePurchase = catchAsync(async (req: Request, res: Response) => {
  await manufacturePurchaseService.updatePurchase(req.params.id, req.body);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Purchase updated successfully",
    data: "",
  });
});

// Delete Purchase
const deletePurchase = catchAsync(async (req: Request, res: Response) => {
  await manufacturePurchaseService.deletePurchase(req.params.id);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Purchase deleted successfully",
    data: "",
  });
});

export const manufacturePurchaseController = {
  createPurchase,
  getAllPurchases,
  getSinglePurchase,
  updatePurchase,
  deletePurchase,
};
