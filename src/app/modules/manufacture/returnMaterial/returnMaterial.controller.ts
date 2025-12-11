import catchAsync from "../../../../shared/catchAsync";
import sendResponse from "../../../../shared/sendResponse";
import { ReturnMaterialService } from "./returnMetarial.service";
import { Request, Response } from "express";
import httpStatus from "http-status";
import pick from "../../../../shared/pick";

const createReturnMaterial = catchAsync(async (req: Request, res: Response) => {
  const result = await ReturnMaterialService.createReturnMaterial(req.body);

  sendResponse(res, {
    status_code: httpStatus.CREATED,
    success: true,
    message: "Return material created successfully",
    data: result,
  });
});

const getAllReturnMaterials = catchAsync(
  async (req: Request, res: Response) => {
    const filters = pick(req.query, [
      "searchTerm",
      "supplier_id",
      "return_status",
      "startDate",
      "endDate",
    ]);

    const paginationOptions = pick(req.query, [
      "page",
      "limit",
      "sortBy",
      "sortOrder",
    ]);

    const result = await ReturnMaterialService.getAllReturnMaterials(
      filters,
      paginationOptions
    );

    sendResponse(res, {
      status_code: httpStatus.OK,
      success: true,
      message: "Return materials retrieved successfully",
      data: result.data,
      meta: result.meta,
    });
  }
);

const getSingleReturnMaterial = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;
    const result = await ReturnMaterialService.getSingleReturnMaterial(id);

    sendResponse(res, {
      status_code: httpStatus.OK,
      success: true,
      message: "Return material retrieved successfully",
      data: result,
    });
  }
);

const updateReturnMaterial = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await ReturnMaterialService.updateReturnMaterial(id, req.body);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Return material updated successfully",
    data: result,
  });
});

const ReturnMaterialBySupplierId = catchAsync(async (req: Request, res: Response) => {
  const { supplierId } = req.params;
  const result = await ReturnMaterialService.getReturnMaterialsBySupplierId(supplierId);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Return material deleted successfully",
    data: result,
  });
});

export const ReturnMaterialsController = {
  createReturnMaterial,
  getAllReturnMaterials,
  getSingleReturnMaterial,
  updateReturnMaterial,
  ReturnMaterialBySupplierId,
};
