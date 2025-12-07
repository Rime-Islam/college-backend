import mongoose, { SortOrder } from "mongoose";
import ApiError from "../../../../errors/ApiError";
import { paginationHelper } from "../../../../helpers/paginationHelper";
import { IPaginationOptions } from "../../../../interfaces/paginationType";
import { IFilterOption } from "../../orders/order/order.interface";
import httpStatus from "http-status";
import {
  IPurchase,
  IPurchaseItem,
  IPurchasePayload,
} from "./purchase.interface";
import { SupplierModel } from "../../supplier/supplier.model";
import { Material } from "../material/material.model";
import { Purchase } from "./purchase.model";

const createPurchase = async (data: IPurchasePayload) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const supplier = await SupplierModel.findById(data.supplier_id).session(
      session
    );
    if (!supplier) throw new ApiError(404, "Supplier not found");

    const materialIds = data.purchaseItem.map((item) => item.material_id);
    const materials = await Material.find({
      _id: { $in: materialIds },
    }).session(session);

    if (materials.length !== materialIds.length) {
      throw new ApiError(400, "One or more materials not found");
    }

    // Find existing purchases to calculate average price
    const existingPurchases = await Purchase.find({
      "purchase_items.material_id": { $in: materialIds },
    }).session(session);

    // Build a map of material_id to latest purchase item for average calculation
    const existingItemsMap = new Map();
    existingPurchases.forEach((purchase) => {
      purchase.purchase_items.forEach((item) => {
        const materialIdStr = item.material_id.toString();
        if (materialIds.some((id) => id.toString() === materialIdStr)) {
          // Keep the most recent one or one with remaining quantity
          if (
            !existingItemsMap.has(materialIdStr) ||
            item.remaining_quantity > 0
          ) {
            existingItemsMap.set(materialIdStr, item);
          }
        }
      });
    });

    const purchaseItemsToEmbed: IPurchaseItem[] = [];

    for (const item of data.purchaseItem) {
      const material = materials.find(
        (m) => m._id.toString() === item.material_id.toString()
      );
      if (!material) throw new ApiError(400, "Material not found");

      const existingItem = existingItemsMap.get(item.material_id.toString());

      let newAveragePrice: number;
      const newTotalQuantity =
        (material.material_quantity || 0) + item.material_quantity;

      if (existingItem) {
        if (existingItem.remaining_quantity > 0) {
          newAveragePrice =
            (existingItem.material_buying_price + item.material_buying_price) /
            2;
        } else {
          newAveragePrice = item.material_buying_price;
        }
      } else {
        newAveragePrice = item.material_buying_price;
      }

      // Prepare update object
      const updateData: any = {
        material_buying_price: parseFloat(newAveragePrice.toFixed(2)),
        material_quantity: newTotalQuantity,
      };

      // Only update material_quantity_alert if provided in the request
      if (item.material_quantity_alert !== undefined && item.material_quantity_alert !== null) {
        updateData.material_quantity_alert = item.material_quantity_alert;
      }

      await Material.findByIdAndUpdate(
        item.material_id,
        { $set: updateData },
        { session }
      );

      // Build the purchase item object to embed (without material_quantity_alert)
      purchaseItemsToEmbed.push({
        material_id: item.material_id,
        material_buying_price: item.material_buying_price,
        material_quantity: item.material_quantity,
        remaining_quantity: item.material_quantity,
      });
    }

    // Create the ManufacturePurchase record with embedded purchase items
    const [newPurchase] = await Purchase.create(
      [
        {
          purchase_items: purchaseItemsToEmbed,
          supplier_id: data.supplier_id,
          purchase_note: data.purchase_note,
        },
      ],
      { session }
    );

    if (!newPurchase) throw new ApiError(400, "Failed to create Purchase");

    await session.commitTransaction();
    session.endSession();

    return newPurchase;
  } catch (err) {
    await session.abortTransaction();
    session.endSession();
    throw err;
  }
};

const getAllPurchases = async (
  filters: IFilterOption,
  paginationOptions: IPaginationOptions
) => {
  const { searchTerm, ...filterData } = filters;
  console.log(searchTerm);
  // const searchFields = ["material_id", "supplier_id"];
  const andCondition = [];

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

  const data = await Purchase.find(whereCondition)
    .populate({
      path: "purchase_items",
      populate: {
        path: "material_id",
        select: "-__v",
        model: "material",
      },
    })
    .populate({
      path: "supplier_id",
      select: "-__v -account_balance -createdAt -updatedAt",
    })
    .sort({ ...sortConditions, createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  const total = await Purchase.countDocuments(whereCondition);

  return {
    meta: { page, limit, total },
    data,
  };
};

const getSinglePurchase = async (id: string) => {
  const purchase = await Purchase.findById(id);

  if (!purchase) {
    throw new ApiError(httpStatus.NOT_FOUND, "Purchase not found");
  }
  return purchase;
};

const updatePurchase = async (
  id: string,
  payload: Partial<IPurchase>
) => {
  const updatedPurchase = await Purchase.findByIdAndUpdate(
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

  return;
};

const deletePurchase = async (id: string) => {
  const deletedPurchase = await Purchase.findByIdAndDelete(id);
  if (!deletedPurchase) {
    throw new ApiError(httpStatus.NOT_FOUND, "Purchase not found");
  }
  return;
};

export const manufacturePurchaseService = {
  createPurchase,
  getAllPurchases,
  getSinglePurchase,
  updatePurchase,
  deletePurchase,
};
