import { SortOrder } from "mongoose";
import ApiError from "../../../../errors/ApiError";
import { paginationHelper } from "../../../../helpers/paginationHelper";
import { IPaginationOptions } from "../../../../interfaces/paginationType";
import { IFilterOption } from "../../order/order.interface";
import {
  IManufactureMaterial,
  IManufactureMaterialPayload,
} from "./manufactureMaterial.interface";
import { ManufactureMaterial } from "./manufactureMaterial.model";
import httpStatus from "http-status";

const createMaterial = async (data: IManufactureMaterialPayload) => {
  const Material = await ManufactureMaterial.create(data);
  if (!Material) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Failed to create Material");
  }

  return Material;
};

const getAllMaterials = async (
  filters: IFilterOption,
  paginationOptions: IPaginationOptions
) => {
  const { search_term, ...filterData } = filters;

  const searchFields = ["manufacture_material_name", "manufacture_material_unit"];
  const andCondition = [];

  if (search_term) {
    andCondition.push({
      $or: searchFields.map((field) => ({
        [field]: { $regex: search_term, $options: "i" },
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

  const data = await ManufactureMaterial.find(whereCondition)
    .sort(sortConditions)
    .skip(skip)
    .limit(limit);

  const total = await ManufactureMaterial.countDocuments(whereCondition);

  return {
    meta: { page, limit, total },
    data,
  };
};

const getSingleMaterial = async (id: string) => {
  const Material = await ManufactureMaterial.findById(id);

  if (!Material) {
    throw new ApiError(httpStatus.NOT_FOUND, "Material not found");
  }
  return Material;
};

const updateMaterial = async (
  id: string,
  payload: Partial<IManufactureMaterial>
) => {
  const updatedMaterial = await ManufactureMaterial.findByIdAndUpdate(
    id,
    { $set: payload },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!updatedMaterial) {
    throw new ApiError(httpStatus.NOT_FOUND, "Material not found");
  }

  return updatedMaterial;
};

const deleteMaterial = async (id: string) => {
  const deletedMaterial = await ManufactureMaterial.findByIdAndDelete(id);
  if (!deletedMaterial) {
    throw new ApiError(httpStatus.NOT_FOUND, "Material not found");
  }
  return "";
};

export const manufactureMaterialService = {
  createMaterial,
  getAllMaterials,
  getSingleMaterial,
  updateMaterial,
  deleteMaterial,
};
