import { SortOrder } from "mongoose";
import { ICategory } from "./category.interface";
import { CategoryModel } from "./category.model";
import httpStatus from "http-status";
import ApiError from "../../../../errors/ApiError";
import { IFilterOption } from "../../orders/order/order.interface";
import { IPaginationOptions } from "../../../../interfaces/paginationType";
import { paginationHelper } from "../../../../helpers/paginationHelper";

const createCategory = async (data: ICategory) => {
  const existingCategory = await CategoryModel.findOne({
    category_name: { $regex: `^${data.category_name}$`, $options: "i" },
  });
  if (existingCategory) {
    throw new ApiError(
      httpStatus.CONFLICT,
      "Category with this name already exists"
    );
  }

  const category = await CategoryModel.create(data);
  if (!category) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Failed to create category");
  }

  return category;
};

const getAllCategories = async (
  filters: IFilterOption,
  paginationOptions: IPaginationOptions
) => {
  const { searchTerm, ...filterData } = filters;

  const searchFields = ["category_name"];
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

  const data = await CategoryModel.find(whereCondition, { __v: 0 })
    .sort({
      ...sortConditions,
      createdAt: -1,
    })
    .skip(skip)
    .limit(limit);

  const total = await CategoryModel.countDocuments(whereCondition);

  return {
    meta: { page, limit, total },
    data,
  };
};

const updateCategory = async (id: string, payload: Partial<ICategory>) => {
  if (payload.category_name) {
    const existingCategory = await CategoryModel.findOne({
      category_name: { $regex: `^${payload.category_name}$`, $options: "i" },
      _id: { $ne: id },
    });
    if (existingCategory) {
      throw new ApiError(
        httpStatus.CONFLICT,
        "Category with this name already exists"
      );
    }
  }

  const updatedCategory = await CategoryModel.findByIdAndUpdate(
    id,
    { $set: payload },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!updatedCategory) {
    throw new ApiError(httpStatus.NOT_FOUND, "Category not found");
  }

  return updatedCategory;
};

const deleteCategory = async (id: string) => {
  const deletedCategory = await CategoryModel.findByIdAndDelete(id);
  if (!deletedCategory) {
    throw new ApiError(httpStatus.NOT_FOUND, "Category not found");
  }
  return deletedCategory;
};

export const CategoryService = {
  createCategory,
  getAllCategories,
  updateCategory,
  deleteCategory,
};