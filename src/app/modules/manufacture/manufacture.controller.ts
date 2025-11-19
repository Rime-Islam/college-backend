import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import { ManufactureService } from "./manufacture.service";
import httpStatus from "http-status";
import { Request, Response } from "express";
import pick from "../../../shared/pick";
import { paginationFields } from "../../../constants/paginationConst";

const createManufacture = catchAsync(async (req: Request, res: Response) => {
  const result = await ManufactureService.createManufacture(req.body);

  sendResponse(res, {
    statusCode: httpStatus.CREATED,
    success: true,
    message: "Manufacture created successfully",
    data: result,
  });
});

// Get All Manufactures
const getAllManufactures = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, [
    "supplierId",
    "name",
    "branchId",
    "searchTerm",
  ]);
  const paginationOptions = pick(req.query, paginationFields);

  const result = await ManufactureService.getAllManufactures(
    filters,
    paginationOptions
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Manufactures fetched successfully",
    meta: result.meta,
    data: result.data,
  });
});

// Get Single Manufacture
const getSingleManufacture = catchAsync(async (req: Request, res: Response) => {
  const result = await ManufactureService.getSingleManufacture(req.params.id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Manufacture fetched successfully",
    data: result,
  });
});

// Update Manufacture
const updateManufacture = catchAsync(async (req: Request, res: Response) => {
  const result = await ManufactureService.updateManufacture(
    req.params.id,
    req.body
  );

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Manufacture updated successfully",
    data: result,
  });
});

// Delete Manufacture
const deleteManufacture = catchAsync(async (req: Request, res: Response) => {
  await ManufactureService.deleteManufacture(req.params.id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: "Manufacture deleted successfully",
    data: "",
  });
});

export const ManufactureController = {
  createManufacture,
  getAllManufactures,
  getSingleManufacture,
  updateManufacture,
  deleteManufacture,
};
