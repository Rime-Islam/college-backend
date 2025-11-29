import catchAsync from "../../../shared/catchAsync";
import pick from "../../../shared/pick";
import sendResponse from "../../../shared/sendResponse";
import { Request, Response } from "express";
import httpStatus from "http-status";
import { paginationFields } from "../../../constants/paginationConst";
import { BranchService } from "./branch.service";

const createBranch = catchAsync(async (req: Request, res: Response) => {
  const result = await BranchService.createBranch(req.body);

  sendResponse(res, {
    status_code: httpStatus.CREATED,
    success: true,
    message: "Branch created successfully",
    data: result,
  });
});

// Get All Branches
const getAllBranches = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, [
    "branch_name",
    "branch_phone",
    "search_term",
  ]);
  const paginationOptions = pick(req.query, paginationFields);

  const result = await BranchService.getAllBranches(filters, paginationOptions);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Branches fetched successfully",
    meta: result.meta,
    data: result.data,
  });
});

// Get Single Branch
const getSingleBranch = catchAsync(async (req: Request, res: Response) => {
  const result = await BranchService.getSingleBranch(req.params.id);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Branch fetched successfully",
    data: result,
  });
});

// Update Branch
const updateBranch = catchAsync(async (req: Request, res: Response) => {
  const result = await BranchService.updateBranch(req.params.id, req.body);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Branch updated successfully",
    data: result,
  });
});

// Delete Branch
const deleteBranch = catchAsync(async (req: Request, res: Response) => {
  await BranchService.deleteBranch(req.params.id);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Branch deleted successfully",
    data: "",
  });
});

export const BranchController = {
  createBranch,
  getAllBranches,
  getSingleBranch,
  updateBranch,
  deleteBranch,
};
