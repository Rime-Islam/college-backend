import mongoose, { SortOrder } from "mongoose";
import ApiError from "../../../../errors/ApiError";
import { paginationHelper } from "../../../../helpers/paginationHelper";
import { IPaginationOptions } from "../../../../interfaces/paginationType";
import { IFilterOption } from "../../order/order.interface";
import httpStatus from "http-status";
import { ManufacturePurchase } from "./manufacturePurchase.model";
import {
  IManufacturePurchase,
  IManufacturePurchasePayload,
} from "./manufacturePurchase.interface";
import { SupplierModel } from "../../supplier/supplier.model";

const createPurchase = async (data: IManufacturePurchasePayload) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Create purchase record
    const [purchase] = await ManufacturePurchase.create([data], { session });
    if (!purchase) {
      throw new ApiError(httpStatus.BAD_REQUEST, "Failed to create Purchase");
    }

    const totalCost = purchase.buyingPrice * purchase.quantity;

    // 1. Read previous supplier balance
    const supplier = await SupplierModel.findById(purchase.supplierId).session(
      session
    );

    if (!supplier) {
      throw new ApiError(httpStatus.NOT_FOUND, "Supplier not found");
    }

    const previousBalance = supplier.accountBalance || 0;

    // 2. Calculate updated balance
    const updatedBalance = previousBalance + totalCost;

    // 3. Decide accountType based on updated balance
    const accountType = updatedBalance < 0 ? "toReceive" : "toPay";

    // 4. Update supplier with correct values
    await SupplierModel.findByIdAndUpdate(
      purchase.supplierId,
      {
        $set: {
          accountBalance: updatedBalance,
          accountType,
        },
        $push: {
          soldMaterials: purchase._id,
        },
      },
      { session }
    );

    // Commit transaction
    await session.commitTransaction();
    session.endSession();

    return {
      ...purchase.toObject(),
      totalCost,
    };
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw error;
  }
};

const getAllPurchases = async (
  filters: IFilterOption,
  paginationOptions: IPaginationOptions
) => {
  const { searchTerm, ...filterData } = filters;

  const searchFields = ["materialId", "supplierId"];
  const andCondition = [];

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

  const data = await ManufacturePurchase.find(whereCondition)
    .populate("materialId", { _id: 0 })
    .populate("supplierId", {
      _id: 0,
      accountBalance: 0,
      createdAt: 0,
      updatedAt: 0,
    })
    .sort(sortConditions)
    .skip(skip)
    .limit(limit);

  const total = await ManufacturePurchase.countDocuments(whereCondition);

  return {
    meta: { page, limit, total },
    data,
  };
};

const getSinglePurchase = async (id: string) => {
  const Purchase = await ManufacturePurchase.findById(id);

  if (!Purchase) {
    throw new ApiError(httpStatus.NOT_FOUND, "Purchase not found");
  }
  return Purchase;
};

/* the update and delete purchase are not available yet   */

const updatePurchase = async (
  id: string,
  payload: Partial<IManufacturePurchase>
) => {
  const updatedPurchase = await ManufacturePurchase.findByIdAndUpdate(
    id,
    { $set: payload },
    {
      new: true,
      runValidators: true,
    }
  );

  if (!updatedPurchase) {
    throw new ApiError(httpStatus.NOT_FOUND, "Purchase not found");
  }

  return updatedPurchase;
};

const deletePurchase = async (id: string) => {
  const deletedPurchase = await ManufacturePurchase.findByIdAndDelete(id);
  if (!deletedPurchase) {
    throw new ApiError(httpStatus.NOT_FOUND, "Purchase not found");
  }
  return "";
};

export const manufacturePurchaseService = {
  createPurchase,
  getAllPurchases,
  getSinglePurchase,
  updatePurchase,
  deletePurchase,
};
