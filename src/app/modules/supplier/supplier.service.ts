import { SortOrder } from "mongoose";
import ApiError from "../../../errors/ApiError";
import { paginationHelper } from "../../../helpers/paginationHelper";
import { IPaginationOptions } from "../../../interfaces/paginationType";

import { ISupplierPayload } from "./supplier.interface";
import { ISupplierFilterOption, SupplierModel } from "./supplier.model";
import httpStatus from "http-status";
import { relationField, searchableFields } from "./supplier.const";

const getSuppliers = async (
  filters: ISupplierFilterOption,
  paginationOptions: IPaginationOptions,
  relationFields: typeof relationField
) => {
  const { search_term, ...filterData } = filters;
  console.log("relationFields", relationFields);
  const andConditions = [];
  // Search condition
  if (search_term) {
    andConditions.push({
      $or: searchableFields.map((field) => ({
        [field]: { $regex: search_term, $options: "i" },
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

  const { page, limit, skip, sort_by, sort_order } =
    paginationHelper.calculatePagination(paginationOptions);

  const sortConditions: Record<string, SortOrder> = {};

  if (sort_by && sort_order) {
    sortConditions[sort_by] = sort_order;
  }

  const data = await SupplierModel.find(whereCondition, { account_balance: 0 })
    .populate("sold_materials", {
      _id: 1,
      material_id: 1,
      quantity: 1,
      buying_price: 1,
      expire_date: 1,
      createdAt: 1,
    })
    .populate("branch_id", {
      _id: 1,
      name: 1,
      phone: 1,
    })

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
  const supplier = await SupplierModel.findById(id)
   .populate("sold_materials", {
      _id: 1,
      material_id: 1,
      quantity: 1,
      buying_price: 1,
      expire_date: 1,
      createdAt: 1,
    })
    .populate("branch_id", {
      _id: 1,
      name: 1,
      phone: 1,
    })
  if (!supplier) {
    throw new ApiError(httpStatus.NOT_FOUND, "Supplier not found");
  }
  return supplier;
};

const updateSupplier = async (id: string, updateData: ISupplierPayload) => {
  const updatedSupplier = await SupplierModel.findByIdAndUpdate(id, updateData);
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
