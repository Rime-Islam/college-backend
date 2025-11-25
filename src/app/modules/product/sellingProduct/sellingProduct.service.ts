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
      if (!item.manufacture_purchase || !item.manufacture_quantity) continue;

      const purchase = await ManufacturePurchase.findById(
        item.manufacture_purchase
      ).session(session);

      if (!purchase) {
        throw new ApiError(
          httpStatus.NOT_FOUND,
          `Manufacture purchase not found: ${item.manufacture_purchase}`
        );
      }

      if (purchase.manufacture_purchase_quantity < item.manufacture_quantity) {
        throw new ApiError(
          httpStatus.BAD_REQUEST,
          `Not enough quantity in purchase ${purchase._id}`
        );
      }

      purchase.manufacture_purchase_quantity -= item.manufacture_quantity;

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

    await session.commitTransaction();
    session.endSession();

    return createdSellingProduct[0];
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw error;
  }
};

const getAllSellingProducts = async (
  filters: IFilterOption,
  paginationOptions: IPaginationOptions
) => {
  const { search_term, ...filterData } = filters;

  const searchFields = ["selling_price", "quantity"];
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

  const data = await SellingProductModel.find(whereCondition)
    .populate("product_id")
    .populate("manufacture_purchase")
    .sort({
      ...sortConditions,
      createdAt: -1,
    })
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
    .populate("product_id")
    .populate("manufacture_purchase");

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
    .populate("product_id")
    .populate("manufacture_purchase");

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
