import mongoose, { SortOrder } from "mongoose";
import httpStatus from "http-status";
import { IProduct } from "./product.interface";
import { Product } from "./product.model";
import ApiError from "../../../../errors/ApiError";
import { IPaginationOptions } from "../../../../interfaces/paginationType";
import { IFilterOption } from "../../order/order.interface";
import { paginationHelper } from "../../../../helpers/paginationHelper";
import { Stock } from "../../stock/stock.model";

const createProduct = async (
  parsedData: IProduct
  // productFile: string | undefined,
  // productFile_key: string | undefined
) => {
  // try {
  //   if (parsedData) {
  //     parsedData.product_image = {
  //       location: productFile,
  //       key: productFile_key,
  //     };

  const product = await Product.create({
    ...parsedData,
  });

  if (!product) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Failed to create product");
  }

  return product;
  // }
  // } catch (error) {
  //   console.error("Error creating product:", error);
  //   throw new ApiError(httpStatus.BAD_REQUEST, "Error creating product");
  // }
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
  userId: string
  // productFile?: string | undefined,
  // productFile_key?: string | undefined
) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    console.log(userId)
    const existingProduct = await Product.findById(id).session(session);

    if (!existingProduct) {
      throw new ApiError(httpStatus.NOT_FOUND, "Product not found");
    }

    let totalManufactureCost = 0;

    if (parsedData.manufacture?.manufacture_products?.length) {
      parsedData.manufacture.manufacture_products.forEach((item) => {
        const cost =
          Number(item.manufacture_cost) * Number(item.manufacture_quantity);
        totalManufactureCost += cost;
      });

      parsedData.manufacture.total_manufacture_cost = totalManufactureCost;
    }

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { $set: parsedData },
      { new: true, runValidators: true, session }
    );

    if (!updatedProduct) {
      throw new ApiError(httpStatus.NOT_FOUND, "Product update failed");
    }

    await Stock.create(
      [
        {
          product_id: updatedProduct._id,
          product_manufacture_cost: totalManufactureCost,
          selling_price:
          parsedData.selling_price ?? updatedProduct.selling_price,
          // created_by: userId,
        },
      ],
      { session }
    );
    await session.commitTransaction();
    session.endSession();

    return updatedProduct;
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Error updating product:", error);
    throw new ApiError(httpStatus.BAD_REQUEST, "Error updating product");
  }
};

const deleteProduct = async (id: string) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();
    const deletedProduct = await Product.findByIdAndDelete(id, { session });

    if (!deletedProduct) {
      throw new ApiError(404, "Product not found");
    }
    await Stock.deleteMany({ product_id: id }, { session });

    await session.commitTransaction();
    session.endSession();

    return "Product and related stock deleted successfully";
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error(error);
    throw new ApiError(400, "Error deleting product");
  }
};

export const ProductService = {
  createProduct,
  getAllProducts,
  getSingleProduct,
  updateProduct,
  deleteProduct,
};
