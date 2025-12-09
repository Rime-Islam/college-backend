import catchAsync from "../../../../shared/catchAsync";
import sendResponse from "../../../../shared/sendResponse";
import httpStatus from "http-status";
import { Request, Response } from "express";
import pick from "../../../../shared/pick";
import { paginationFields } from "../../../../constants/paginationConst";
import { MaterialService } from "./material.service";

const createMaterial = catchAsync(async (req: Request, res: Response) => {
  await MaterialService.createMaterial(req.body);

  sendResponse(res, {
    status_code: httpStatus.CREATED,
    success: true,
    message: "Material created successfully",
    data: "",
  });
});

// Get All Materials
const getAllMaterials = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, [
    "material_name  ",
    "material_unit_name",
    "material_status",
    "searchTerm",
  ]);
  const paginationOptions = pick(req.query, paginationFields);

  const result = await MaterialService.getAllMaterials(
    filters,
    paginationOptions
  );

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Materials fetched successfully",
    meta: result.meta,
    data: result.data,
  });
});

// Get Single Material
const getSingleMaterial = catchAsync(async (req: Request, res: Response) => {
  const result = await MaterialService.getSingleMaterial(req.params.id);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Material fetched successfully",
    data: result,
  });
});

// Update Material
const updateMaterial = catchAsync(async (req: Request, res: Response) => {
  await MaterialService.updateMaterial(req.params.id, req.body);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Material updated successfully",
    data: "",
  });
});

// Delete Material
const deleteMaterial = catchAsync(async (req: Request, res: Response) => {
  await MaterialService.deleteMaterial(req.params.id);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Material deleted successfully",
    data: "",
  });
});

const getSingleMaterialInfo = catchAsync(
  async (req: Request, res: Response) => {
    const result = await MaterialService.getMaterialPurchasesByMaterialId(
      req.params.id
    );

    sendResponse(res, {
      status_code: httpStatus.OK,
      success: true,
      message: "Material Info fetched successfully",
      data: result,
    });
  }
);

const getActiveMaterials = async (req: Request, res: Response) => {
    const { search } = req.query;

    const result = await MaterialService.getActiveMaterialsAggregate(search);

      sendResponse(res, {
      status_code: httpStatus.OK,
      success: true,
      message: "Material Info fetched successfully",
      data: result,
    });
};


export const MaterialController = {
  createMaterial,
  getAllMaterials,
  getSingleMaterial,
  updateMaterial,
  deleteMaterial,
  getSingleMaterialInfo,
  getActiveMaterials,
};
