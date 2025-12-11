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

  const { page, limit, skip, sort_by, sort_order } =
    paginationHelper.calculatePagination(paginationOptions);

  const sortConditions: Record<string, SortOrder> = {};

  if (sort_by && sort_order) {
    sortConditions[sort_by] = sort_order;
  }

  const data = await SupplierModel.find(whereCondition, {
    __v: 0,
    updatedAt: 0,
  })
    // .populate("branch_id", {
    //   _id: 1,
    //   branch_name: 1,
    //   branch_phone: 1,
    // })
    .sort(sortConditions)
    .skip(skip)
    .limit(limit)
    .lean();

  const total = await SupplierModel.countDocuments(whereCondition);

  return {
    meta: { page, limit, total },
    data,
  };
};

const getSupplierById = async (id: string) => {
  const supplier = await SupplierModel.findById(id, {
    account_balance: 0,
    __v: 0,
    updatedAt: 0,
  }); /* .populate("branch_id", {
    _id: 1,
    branch_name: 1,
    branch_phone: 1,
  }); */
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
const changeStatusSupplier = async (
  id: string,
  status: "active" | "inactive"
) => {
  const updatedSupplier = await SupplierModel.findByIdAndUpdate(
    id,
    { supplier_status: status },
    {
      new: true, 
      runValidators: true, 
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

const getAllActiveSuppliers = async (query: any) => {
  const { search } = query;

  const filter: any = { supplier_status: "active" };

  if (search) {
    filter.$or = [
      { supplier_name: { $regex: search, $options: "i" } },
      { supplier_phone: { $regex: search, $options: "i" } },
    ];
  }

  const suppliers = await SupplierModel.find(filter)
    .select("_id supplier_name")
    .sort({ supplier_name: 1 });

  return {
    data: suppliers,
  };
};


export const SupplierService = {
  getSuppliers,
  createSupplier,
  getSupplierById,
  updateSupplier,
  deleteSupplier,
  changeStatusSupplier,
  getAllActiveSuppliers,
};
