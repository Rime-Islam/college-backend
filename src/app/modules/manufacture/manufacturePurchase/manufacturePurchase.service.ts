import mongoose, { SortOrder } from "mongoose";
import ApiError from "../../../../errors/ApiError";
import { paginationHelper } from "../../../../helpers/paginationHelper";
import { IPaginationOptions } from "../../../../interfaces/paginationType";
import { IFilterOption } from "../../orders/order/order.interface";
import httpStatus from "http-status";
import { ManufacturePurchase } from "./manufacturePurchase.model";
import { IManufacturePurchase } from "./manufacturePurchase.interface";
import { SupplierModel } from "../../supplier/supplier.model";
import { ManufactureMaterial } from "../manufactureMaterial/manufactureMaterial.model";
import { IMaterialPurchasePayload } from "../purchaseItems/purchaseItems.interface";
import { PurchaseItem } from "../purchaseItems/purchaseItems.modal";

const createPurchase = async (data: IMaterialPurchasePayload) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const supplier = await SupplierModel.findById(data.supplier_id).session(
      session
    );
    if (!supplier) throw new ApiError(404, "Supplier not found");

    const materialIds = data.purchaseItem.map((item) => item.material_id);
    const materials = await ManufactureMaterial.find({
      _id: { $in: materialIds },
    }).session(session);

    if (materials.length !== materialIds.length) {
      throw new ApiError(400, "One or more materials not found");
    }

    const existingPurchases = await PurchaseItem.find({
      material_id: { $in: materialIds },
    }).session(session);

    const existingItemsMap = new Map();
    existingPurchases.forEach((item) => {
      const materialIdStr = item.material_id.toString();
      if (materialIds.some((id) => id.toString() === materialIdStr)) {
        existingItemsMap.set(materialIdStr, item);
      }
    });

    const createdPurchaseItemIds: mongoose.Types.ObjectId[] = [];

    for (const item of data.purchaseItem) {
      const material = materials.find(
        (m) => m._id.toString() === item.material_id.toString()
      );
      if (!material) throw new ApiError(400, "Material not found");

      const existingItem = existingItemsMap.get(item.material_id.toString());

      let newAveragePrice: number;
      const newTotalQuantity =
        (material.manufacture_material_quantity || 0) + item.material_quantity;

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
      await ManufactureMaterial.findByIdAndUpdate(
        item.material_id,
        {
          $set: {
            average_buying_price: parseFloat(newAveragePrice.toFixed(2)),
            manufacture_material_quantity: newTotalQuantity,
          },
        },
        { session }
      );

      const [purchaseItem] = await PurchaseItem.create(
        [
          {
            material_id: item.material_id,
            material_buying_price: item.material_buying_price,
            material_quantity: item.material_quantity,
            remaining_quantity: item.material_quantity,
          },
        ],
        { session }
      );

      createdPurchaseItemIds.push(purchaseItem._id);
    }

    // Create the ManufacturePurchase record with references to PurchaseItems
    const [newPurchase] = await ManufacturePurchase.create(
      [
        {
          purchase_items: createdPurchaseItemIds,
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

  const data = await ManufacturePurchase.find(whereCondition)
    .populate({
      path: "purchase_items",
      populate: {
        path: "material_id",
        select: "-__v",
        model: "manufacture_material",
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

  return;
};

const deletePurchase = async (id: string) => {
  const deletedPurchase = await ManufacturePurchase.findByIdAndDelete(id);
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
