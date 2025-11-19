import { SortOrder } from "mongoose";
import ApiError from "../../../errors/ApiError";
import { paginationHelper } from "../../../helpers/paginationHelper";
import { IPaginationOptions } from "../../../interfaces/paginationType";
import { IFilterOption } from "../order/order.interface";
import { IManufacture } from "./manufacture.interface";
import { ManufactureModel } from "./manufacture.model";
import httpStatus from "http-status";

const createManufacture = async (data: IManufacture) => {
  const manufacture = await ManufactureModel.create(data);
  if (!manufacture) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Failed to create manufacture");
  }

  return manufacture;
};

const getAllManufactures = async (
  filters: IFilterOption,
  paginationOptions: IPaginationOptions
) => {
  const { searchTerm, ...filterData } = filters;

  const searchFields = ["name", "unit", "notes"];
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

  const { page, limit, skip, sortBy, sortOrder } =
    paginationHelper.calculatePagination(paginationOptions);

  const sortConditions: { [key: string]: SortOrder } = {};
  if (sortBy && sortOrder) {
    sortConditions[sortBy] = sortOrder;
  }

  const data = await ManufactureModel.find(whereCondition)
    // .populate("supplierId", "name email phone")
    // .populate("branchId", "name address")
    .sort(sortConditions)
    .skip(skip)
    .limit(limit);

  const total = await ManufactureModel.countDocuments(whereCondition);

  return {
    meta: { page, limit, total },
    data,
  };
};

const getSingleManufacture = async (id: string) => {
  const manufacture = await ManufactureModel.findById(id)
    // .populate("supplierId", "name email phone")
    // .populate("branchId", "name address");

  if (!manufacture) {
    throw new ApiError(httpStatus.NOT_FOUND, "Manufacture not found");
  }
  return manufacture;
};

const updateManufacture = async (
  id: string,
  payload: Partial<IManufacture>
) => {
  const updatedManufacture = await ManufactureModel.findByIdAndUpdate(
    id,
    { $set: payload },
    {
      new: true,
      runValidators: true,
    }
  )
    // .populate("supplierId", "name email phone")
    // .populate("branchId", "name address");

  if (!updatedManufacture) {
    throw new ApiError(httpStatus.NOT_FOUND, "Manufacture not found");
  }

  return updatedManufacture;
};

const deleteManufacture = async (id: string) => {
  const deletedManufacture = await ManufactureModel.findByIdAndDelete(id);
  if (!deletedManufacture) {
    throw new ApiError(httpStatus.NOT_FOUND, "Manufacture not found");
  }
  return deletedManufacture;
};

export const ManufactureService = {
  createManufacture,
  getAllManufactures,
  getSingleManufacture,
  updateManufacture,
  deleteManufacture,
};