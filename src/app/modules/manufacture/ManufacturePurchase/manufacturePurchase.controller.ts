import catchAsync from "../../../../shared/catchAsync";
import sendResponse from "../../../../shared/sendResponse";
import httpStatus from "http-status";
import { manufacturePurchaseService } from "./manufacturePurchase.service";
import { Request, Response } from "express";
import { paginationFields } from "../../../../constants/paginationConst";
import pick from "../../../../shared/pick";
import ApiError from "../../../../errors/ApiError";
import { HttpStatusCode } from "axios";
import { IPurchasePayload } from "./manufacturePurchase.interface";

const createPurchase = catchAsync(async (req: Request, res: Response) => {
  if (!req.user?.id) {
    throw new ApiError(
      HttpStatusCode.Unauthorized,
      "Unauthorized — login required to create purchase."
    );
  }

  const materialData: IPurchasePayload = req.body;
  await manufacturePurchaseService.createPurchase(materialData);

  sendResponse(res, {
    status_code: httpStatus.CREATED,
    success: true,
    message: "Purchase created successfully",
    data: "",
  });
});

// Get All Purchases
const getAllPurchases = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, ["material_id", "supplier_id", "searchTerm"]);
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

const getPurchaseForSupplier = catchAsync(
  async (req: Request, res: Response) => {
    const result = await manufacturePurchaseService.getPurchaseForSupplier(
      req.params.supplierId
    );

    sendResponse(res, {
      status_code: httpStatus.OK,
      success: true,
      message: "Purchase fetched successfully",
      data: result,
    });
  }
);

const getMaterialsPurchaseInfo = async (req: Request, res: Response) => {
  const { materialId } = req.params;
  const result = await manufacturePurchaseService.getAvailableMaterialPurchases(
    materialId
  );
  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Materials Purchase fetched successfully",
    data: result,
  });
};

const getMaterialsPurchaseForSupplier = async (req: Request, res: Response) => {
  const { supplierId } = req.params;
  const result =
    await manufacturePurchaseService.getAvailableMaterialPurchasesForSupplier(
      supplierId
    );
  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Materials Purchase fetched for supplier successfully",
    data: result,
  });
};

const getMaterialsPurchaseById = async (req: Request, res: Response) => {
  const { purchaseId } = req.params;
  const result =
    await manufacturePurchaseService.getPurchaseById(
      purchaseId
    );
  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Materials Purchase fetched successfully",
    data: result,
  });
};

export const manufacturePurchaseController = {
  createPurchase,
  getAllPurchases,
  getPurchaseForSupplier,
  getMaterialsPurchaseInfo,
  getMaterialsPurchaseForSupplier,
  getMaterialsPurchaseById,
};
