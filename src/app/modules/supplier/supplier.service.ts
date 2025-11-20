import { SortOrder } from "mongoose";
import ApiError from "../../../errors/ApiError";
import { paginationHelper } from "../../../helpers/paginationHelper";
import { IPaginationOptions } from "../../../interfaces/paginationType";

import { ISupplierPayload } from "./supplier.interface";
import { ISupplierFilterOption, SupplierModel } from "./supplier.model";
import httpStatus from "http-status";
import { searchableFields } from "./supplier.const";

const getSuppliers = async (
  filters: ISupplierFilterOption,
  paginationOptions: IPaginationOptions
) => {
  const { searchTerm, ...filterData } = filters;

  const andConditions = [];
  // Search condition
  if (searchTerm) {
    andConditions.push({
      $or: searchableFields.map((field) => ({
        [field]: { $regex: searchTerm, $options: "i" },
      })),
    });
  }

  // Exact match filters
  if (Object.keys(filterData).length > 0) {
    Object.entries(filterData).forEach(([field, value]) => {
      andConditions.push({ [field]: value });
    });
  }

  const whereCondition =
    andConditions.length > 0 ? { $and: andConditions } : {};

  const { page, limit, skip, sortBy, sortOrder } =
    paginationHelper.calculatePagination(paginationOptions);

  const sortConditions: Record<string, SortOrder> = {};

  if (sortBy && sortOrder) {
    sortConditions[sortBy] = sortOrder;
  }

  const data = await SupplierModel.find(whereCondition)
    .sort(sortConditions)
    .skip(skip)
    .limit(limit);

  const total = await SupplierModel.countDocuments(whereCondition);

  return {
    meta: { page, limit, total },
    data,
  };
};

const getSupplierById = async (id: string) => {
  const supplier = await SupplierModel.findById(id);
  if (!supplier) {
    throw new ApiError(httpStatus.NOT_FOUND, "Supplier not found");
  }
  return supplier;
};

const updateSupplier = async (id: string, updateData: ISupplierPayload) => {
  const updatedSupplier = await SupplierModel.findByIdAndUpdate(
    id,
    updateData,
    {
      new: true,
    }
  );
  if (!updatedSupplier) {
    throw new ApiError(httpStatus.NOT_FOUND, "Supplier not found");
  }
  return updatedSupplier;
};

const deleteSupplier = async (id: string) => {
  const deletedSupplier = await SupplierModel.findByIdAndDelete(id);
  if (!deletedSupplier) {
    throw new ApiError(httpStatus.NOT_FOUND, "Supplier not found");
  }
  return deletedSupplier;
};
// Create a new supplier
const createSupplier = async (supplierInput: ISupplierPayload) => {
  const newSupplier = await SupplierModel.create(supplierInput);
  if (!newSupplier) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Failed to create supplier");
  }
  return newSupplier;
};

export const SupplierService = {
  getSuppliers,
  createSupplier,
  getSupplierById,
  updateSupplier,
  deleteSupplier,
};
