import { SortOrder } from "mongoose";
import ApiError from "../../../errors/ApiError";
import { paginationHelper } from "../../../helpers/paginationHelper";
import { IPaginationOptions } from "../../../interfaces/paginationType";
import { IFilterOption } from "../orders/order/order.interface";
import { IBranch } from "./branch.interface";
import { BranchModel } from "./branch.model";
import httpStatus from "http-status";

const createBranch = async (data: IBranch) => {
  const existingBranch = await BranchModel.findOne({
    branch_name: data.branch_name,
  });
  if (existingBranch) {
    throw new ApiError(
      httpStatus.CONFLICT,
      "Branch with this phone number already exists"
    );
  }
  const existingByNumber = await BranchModel.findOne({
    branch_phone: data.branch_phone,
  });
  if (existingByNumber) {
    throw new ApiError(
      httpStatus.CONFLICT,
      "Branch with this phone number already exists"
    );
  }

  const branch = await BranchModel.create(data);
  if (!branch) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Failed to create branch");
  }

  return branch;
};

const getAllBranches = async (
  filters: IFilterOption,
  paginationOptions: IPaginationOptions
) => {
  const { searchTerm, ...filterData } = filters;

  const searchFields = ["branch_name", "branch_phone"];
  const andCondition = [];

  // Search term condition
  if (searchTerm) {
    andCondition.push({
      $or: searchFields.map((field) => ({
        [field]: { $regex: searchTerm, $options: "i" },
      })),
    });
  }

  // Filter conditions
  if (Object.keys(filterData).length) {
    andCondition.push({
      $and: Object.entries(filterData).map(([field, value]) => ({
        [field]: value,
      })),
    });
  }

  const whereCondition = andCondition.length > 0 ? { $and: andCondition } : {};

  const { page, limit, skip, sort_by, sort_order } =
    paginationHelper.calculatePagination(paginationOptions);

  const sortConditions: { [key: string]: SortOrder } = {};
  if (sort_by && sort_order) {
    sortConditions[sort_by] = sort_order;
  }

  const data = await BranchModel.find(whereCondition, { __v: 0 })
    // .populate("manager", "name email phone")
    // .populate("staff", "name email phone position")
    .sort({
      ...sortConditions,
      createdAt: -1,
    })
    .skip(skip)
    .limit(limit);

  const total = await BranchModel.countDocuments(whereCondition);

  return {
    meta: { page, limit, total },
    data,
  };
};

const getSingleBranch = async (id: string) => {
  const branch = await BranchModel.findById(id, { __v: 0 });
  // .populate("manager", "name email phone")
  // .populate("staff", "name email phone position");

  if (!branch) {
    throw new ApiError(httpStatus.NOT_FOUND, "Branch not found");
  }
  return branch;
};

const updateBranch = async (id: string, payload: Partial<IBranch>) => {
  // If phone is being updated, check if it's already in use by another branch
  if (payload.branch_phone) {
    const existingBranch = await BranchModel.findOne({
      phone: payload.branch_phone,
      _id: { $ne: id },
    });
    if (existingBranch) {
      throw new ApiError(
        httpStatus.CONFLICT,
        "Branch with this phone number already exists"
      );
    }
  }

  const updatedBranch = await BranchModel.findByIdAndUpdate(
    id,
    { $set: payload },
    {
      new: true,
      runValidators: true,
    }
  );
  // .populate("manager", "name email phone")
  // .populate("staff", "name email phone position");

  if (!updatedBranch) {
    throw new ApiError(httpStatus.NOT_FOUND, "Branch not found");
  }

  return updatedBranch;
};

const deleteBranch = async (id: string) => {
  const deletedBranch = await BranchModel.findByIdAndDelete(id);
  if (!deletedBranch) {
    throw new ApiError(httpStatus.NOT_FOUND, "Branch not found");
  }
  return deletedBranch;
};

export const BranchService = {
  createBranch,
  getAllBranches,
  getSingleBranch,
  updateBranch,
  deleteBranch,
};
