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

    const total_cost = purchase.buying_price * purchase.manufacture_purchase_quantity;

    // 1. Read previous supplier balance
    const supplier = await SupplierModel.findById(purchase.supplier_id).session(
      session
    );

    if (!supplier) {
      throw new ApiError(httpStatus.NOT_FOUND, "Supplier not found");
    }

    const previous_balance = supplier.account_balance || 0;

    // 2. Calculate updated balance
    const updated_balance = previous_balance + total_cost;

    // 3. Decide accountType based on updated balance
    const account_type = updated_balance < 0 ? "to_receive" : "to_pay";

    // 4. Update supplier with correct values
    await SupplierModel.findByIdAndUpdate(
      purchase.supplier_id,
      {
        $set: {
          account_balance: updated_balance,
          account_type,
        },
        $push: {
          sold_materials: purchase._id,
        },
      },
      { session }
    );

    // Commit transaction
    await session.commitTransaction();
    session.endSession();

    return {
      ...purchase.toObject(),
      totalCost: total_cost,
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
  const { search_term, ...filterData } = filters;

  const searchFields = ["material_id", "supplier_id"];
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

  const data = await ManufacturePurchase.find(whereCondition)
    .populate("material_id", { _id: 0 })
    .populate("supplier_id", {
      _id: 0,
      account_balance: 0,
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
