import { SortOrder } from "mongoose";
import httpStatus from "http-status";
import { IProduct } from "./product.interface";
import { Product } from "./product.model";
import ApiError from "../../../../errors/ApiError";
import { IPaginationOptions } from "../../../../interfaces/paginationType";
import { IFilterOption } from "../../order/order.interface";
import { paginationHelper } from "../../../../helpers/paginationHelper";

const createProduct = async (
  parsedData: IProduct,
  productFile: string | undefined,
  productFile_key: string | undefined
) => {
  try {
    if (parsedData) {
      parsedData.product_image = {
        location: productFile,
        key: productFile_key,
      };

      const product = await Product.create({
        ...parsedData,
      });

      if (!product) {
        throw new ApiError(httpStatus.BAD_REQUEST, "Failed to create product");
      }

      return product;
    }
  } catch (error) {
    console.error("Error creating product:", error);
    throw new ApiError(httpStatus.BAD_REQUEST, "Error creating product");
  }
};

const getAllProducts = async (
  filters: IFilterOption,
  paginationOptions: IPaginationOptions
) => {
  const { search_term, ...filterData } = filters;

  const searchFields = ["product_name", "unit_name"];
  const andCondition = [];

  if (search_term) {
    andCondition.push({
      $or: searchFields.map((field) => ({
        [field]: { $regex: search_term, $options: "i" },
      })),
    });
  }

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

  const data = await Product.find(whereCondition)
    .sort({
      ...sortConditions,
      createdAt: -1,
    })
    .skip(skip)
    .limit(limit);

  const total = await Product.countDocuments(whereCondition);

  return {
    meta: { page, limit, total },
    data,
  };
};

const getSingleProduct = async (id: string) => {
  const product = await Product.findById(id);

  if (!product) {
    throw new ApiError(httpStatus.NOT_FOUND, "Product not found");
  }

  return product;
};

const updateProduct = async (
  id: string,
  parsedData: Partial<IProduct>,
  productFile?: string | undefined,
  productFile_key?: string | undefined
) => {
  try {
    if (productFile && productFile_key) {
      parsedData.product_image = {
        location: productFile,
        key: productFile_key,
      };
    }
    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { $set: parsedData },
      { new: true, runValidators: true }
    );

    if (!updatedProduct) {
      throw new ApiError(httpStatus.NOT_FOUND, "Product not found");
    }

    return updatedProduct;
  } catch (error) {
    console.error("Error updating product:", error);
    throw new ApiError(httpStatus.BAD_REQUEST, "Error updating product");
  }
};

const deleteProduct = async (id: string) => {
  const deletedProduct = await Product.findByIdAndDelete(id);

  if (!deletedProduct) {
    throw new ApiError(httpStatus.NOT_FOUND, "Product not found");
  }

  return deletedProduct;
};

export const ProductService = {
  createProduct,
  getAllProducts,
  getSingleProduct,
  updateProduct,
  deleteProduct,
};
