import httpStatus from "http-status";
import catchAsync from "../../../shared/catchAsync";
import { Request, Response } from "express";
import sendResponse from "../../../shared/sendResponse";
import { SupplierService } from "./supplier.service";
import { ISupplierPayload } from "./supplier.interface";
import pick from "../../../shared/pick";
import { paginationFields } from "../../../constants/paginationConst";
import {
  filterField,
  // , relationField
} from "./supplier.const";

// Create Supplier
const createSupplier = catchAsync(async (req: Request, res: Response) => {
  const supplierInfo: ISupplierPayload = req.body;
  const result = await SupplierService.createSupplier(supplierInfo);

  sendResponse(res, {
    status_code: httpStatus.CREATED,
    success: true,
    message: "Supplier created successfully",
    data: result,
  });
});

// Get Suppliers with filtering and pagination
const getSuppliers = catchAsync(async (req: Request, res: Response) => {
  // const relation = pick(req.query, relationField);
  const filters = pick(req.query, filterField);
  const paginationOptions = pick(req.query, paginationFields);

  const result = await SupplierService.getSuppliers(
    filters,
    paginationOptions
    // Object.keys(relation)
  );

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Suppliers retrieved successfully",
    data: result,
  });
});

// Get Supplier by ID
const getSupplierById = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await SupplierService.getSupplierById(id);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Supplier retrieved successfully",
    data: result,
  });
});

// Update Supplier
const updateSupplier = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const updateData: ISupplierPayload = req.body;
  const result = await SupplierService.updateSupplier(id, updateData);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Supplier updated successfully",
    data: result,
  });
});

// Update Supplier
const changeStatusSupplier = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status } = req.body;

  const result = await SupplierService.changeStatusSupplier(id, status);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Supplier status updated successfully",
    data: result,
  });
});

// Delete Supplier
const deleteSupplier = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  await SupplierService.deleteSupplier(id);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Supplier deleted successfully",
    data: "",
  });
});

const getAllActiveSuppliers = catchAsync(
  async (req: Request, res: Response) => {
    const result = await SupplierService.getAllActiveSuppliers(req.query);

    sendResponse(res, {
      status_code: httpStatus.OK,
      success: true,
      message: "Suppliers fetched successfully",
      data: result.data,
    });
  }
);

export const SupplierController = {
  createSupplier,
  getSuppliers,
  getSupplierById,
  updateSupplier,
  deleteSupplier,
  changeStatusSupplier,
  getAllActiveSuppliers,
};
