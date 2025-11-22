import mongoose, { SortOrder } from "mongoose";
import httpStatus from "http-status";
import { ISellingProduct } from "./sellingProduct.interface";
import { SellingProductModel } from "./sellingProduct.model";
import ApiError from "../../../../errors/ApiError";
import { IFilterOption } from "../../order/order.interface";
import { IPaginationOptions } from "../../../../interfaces/paginationType";
import { paginationHelper } from "../../../../helpers/paginationHelper";
import { ManufacturePurchase } from "../../manufacture/manufacturePurchase/manufacturePurchase.model";


const createSellingProduct = async (data: ISellingProduct) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    for (const item of data.manufacture) {
      if (!item.manufacturePurchase || !item.manufactureQuantity) continue;

      const purchase = await ManufacturePurchase.findById(
        item.manufacturePurchase
      ).session(session);

      if (!purchase) {
        throw new ApiError(
          httpStatus.NOT_FOUND,
          `Manufacture purchase not found: ${item.manufacturePurchase}`
        );
      }

      if (purchase.quantity < item.manufactureQuantity) {
        throw new ApiError(
          httpStatus.BAD_REQUEST,
          `Not enough quantity in purchase ${purchase._id}`
        );
      }

      purchase.quantity -= item.manufactureQuantity;

      await purchase.save({ session });
    }

    const createdSellingProduct = await SellingProductModel.create([data], {
      session,
    });


    if (!createdSellingProduct || createdSellingProduct.length === 0) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "Failed to create selling product"
      );
    }

    // STEP 3: Commit the transaction
    await session.commitTransaction();
    session.endSession();

    return createdSellingProduct[0];
  } catch (error) {
    // Rollback everything on error
    await session.abortTransaction();
    session.endSession();
    throw error;
  }
};

const getAllSellingProducts = async (
  filters: IFilterOption,
  paginationOptions: IPaginationOptions
) => {
  const { searchTerm, ...filterData } = filters;

  const searchFields = ["sellingPrice", "quantity"]; 
  const andCondition = [];

  if (searchTerm) {
    andCondition.push({
      $or: searchFields.map((field) => ({
        [field]: { $regex: searchTerm, $options: "i" },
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

  const { page, limit, skip, sortBy, sortOrder } =
    paginationHelper.calculatePagination(paginationOptions);

  const sortConditions: { [key: string]: SortOrder } = {};
  if (sortBy && sortOrder) {
    sortConditions[sortBy] = sortOrder;
  }

  const data = await SellingProductModel.find(whereCondition)
    .populate("productId")
    .populate("manufacturePurchase")
    .sort(sortConditions)
    .skip(skip)
    .limit(limit);

  const total = await SellingProductModel.countDocuments(whereCondition);

  return {
    meta: { page, limit, total },
    data,
  };
};

const getSingleSellingProduct = async (id: string) => {
  const sellingProduct = await SellingProductModel.findById(id)
    .populate("productId")
    .populate("manufacturePurchase");

  if (!sellingProduct) {
    throw new ApiError(httpStatus.NOT_FOUND, "Selling product not found");
  }

  return sellingProduct;
};

const updateSellingProduct = async (
  id: string,
  payload: Partial<ISellingProduct>
) => {
  const updatedSellingProduct = await SellingProductModel.findByIdAndUpdate(
    id,
    { $set: payload },
    { new: true, runValidators: true }
  )
    .populate("productId")
    .populate("manufacturePurchase");

  if (!updatedSellingProduct) {
    throw new ApiError(httpStatus.NOT_FOUND, "Selling product not found");
  }

  return updatedSellingProduct;
};

const deleteSellingProduct = async (id: string) => {
  const deletedSellingProduct = await SellingProductModel.findByIdAndDelete(id);

  if (!deletedSellingProduct) {
    throw new ApiError(httpStatus.NOT_FOUND, "Selling product not found");
  }

  return deletedSellingProduct;
};

export const SellingProductService = {
  createSellingProduct,
  getAllSellingProducts,
  getSingleSellingProduct,
  updateSellingProduct,
  deleteSellingProduct,
};
