import mongoose, { SortOrder, Types } from "mongoose";
import ApiError from "../../../../errors/ApiError";
import { paginationHelper } from "../../../../helpers/paginationHelper";
import { IPaginationOptions } from "../../../../interfaces/paginationType";
import { IFilterOption } from "../../orders/order/order.interface";
import httpStatus from "http-status";
import { IPurchaseItem, IPurchasePayload } from "./purchase.interface";
import { SupplierModel } from "../../supplier/supplier.model";
import { Material } from "../material/material.model";
import { Purchase } from "./purchase.model";
import { generateInvoiceId } from "./purchase.utils";

const createPurchase = async (data: IPurchasePayload) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const materialIds = data.purchaseItem.map((item) => item.material_id);
    const materials = await Material.find({
      _id: { $in: materialIds },
    }).session(session);

    if (materials.length !== materialIds.length) {
      throw new ApiError(400, "One or more materials not found");
    }

    const existingPurchases = await Purchase.find({
      "purchase_items.material_id": { $in: materialIds },
    }).session(session);

    const existingItemsMap = new Map();
    existingPurchases.forEach((purchase) => {
      purchase.purchase_items.forEach((item) => {
        const materialIdStr = item.material_id.toString();
        if (materialIds.some((id) => id.toString() === materialIdStr)) {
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
    let totalPurchaseCost = 0;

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

      const updateData: any = {
        material_buying_price: parseFloat(newAveragePrice.toFixed(2)),
        material_quantity: newTotalQuantity,
      };

      if (
        item.material_quantity_alert !== undefined &&
        item.material_quantity_alert !== null
      ) {
        updateData.material_quantity_alert = item.material_quantity_alert;
      }

      await Material.findByIdAndUpdate(
        item.material_id,
        { $set: updateData },
        { session }
      );

      const itemTotalCost = item.material_buying_price * item.material_quantity;
      totalPurchaseCost += itemTotalCost;

      purchaseItemsToEmbed.push({
        material_id: item.material_id,
        material_buying_price: item.material_buying_price,
        material_quantity: item.material_quantity,
        remaining_quantity: item.material_quantity,
      });
    }

    const invoice_id = await generateInvoiceId();

    const [newPurchase] = await Purchase.create(
      [
        {
          invoice_id,
          purchase_items: purchaseItemsToEmbed,
          supplier_id: data.supplier_id,
          purchase_note: data.purchase_note,
        },
      ],
      { session }
    );

    if (!newPurchase) throw new ApiError(400, "Failed to create Purchase");

    const updatedSupplier = await SupplierModel.findByIdAndUpdate(
      data.supplier_id,
      { $inc: { account_balance: -totalPurchaseCost } },
      { session, new: true }
    );

    if (!updatedSupplier) throw new ApiError(404, "Supplier not found");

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

const getPurchaseForSupplier = async (supplierId: string) => {
  const purchases = await Purchase.aggregate([
    {
      $match: { supplier_id: new mongoose.Types.ObjectId(supplierId) }
    },
    { $sort: { createdAt: -1 } },
    {
      $unwind: {
        path: "$purchase_items",
        preserveNullAndEmptyArrays: true
      }
    },

    {
      $lookup: {
        from: "materials",
        localField: "purchase_items.material_id",
        foreignField: "_id",
        as: "materialInfo",
          pipeline: [
          {
            $project: {
              material_name: 1,
              material_id: 1,
              material_unit_name: 1,
              material_buying_price: 1,
              material_quantity: 1
            }
          }
        ]
      }
    },
    {
      $unwind: {
        path: "$materialInfo",
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $group: {
        _id: "$_id",
        createdAt: { $first: "$createdAt" },
        purchase_items: {
          $push: {
            material_id: "$materialInfo",
            material_buying_price: "$purchase_items.material_buying_price",
            material_quantity: "$purchase_items.material_quantity",
            remaining_quantity: "$purchase_items.remaining_quantity",
            return_ids: "$purchase_items.return_ids",
            expense_ids: "$purchase_items.expense_ids"
          }
        }
      }
    }
  ]);

  if (!purchases || purchases.length === 0) {
    throw new ApiError(
      httpStatus.NOT_FOUND,
      "No purchases found for this supplier"
    );
  }

  return purchases;
};

const getAvailableMaterialPurchases = async (materialId: string) => {
  try {
    const availablePurchases = await Purchase.aggregate([
      { $unwind: '$purchase_items' },
      {
        $match: {
          'purchase_items.material_id': new Types.ObjectId(materialId),
          'purchase_items.remaining_quantity': { $ne: 0 }
        }
      },
      {
        $lookup: {
          from: 'suppliers',
          localField: 'supplier_id',
          foreignField: '_id',
          as: 'supplier_info'
        }
      },
      { $unwind: { path: '$supplier_info', preserveNullAndEmptyArrays: true } },
      {
        $project: {
          purchase_id: '$_id',
          invoice_id: 1,
          purchase_date: '$createdAt',
          purchase_note: 1,
          supplier: {
            supplier_id: '$supplier_id',
            supplier_name: '$supplier_info.name',
            supplier_contact: '$supplier_info.contact',
            supplier_email: '$supplier_info.email',
            supplier_address: '$supplier_info.address'
          },
          purchase_item: {
            material_buying_price: '$purchase_items.material_buying_price',
            material_quantity: '$purchase_items.material_quantity',
            remaining_quantity: '$purchase_items.remaining_quantity',
            expense_ids: '$purchase_items.expense_ids',
            return_ids: '$purchase_items.return_ids'
          }
        }
      },
      { $sort: { purchase_date: -1 } }
    ]);

    return {
      success: true,
      data: availablePurchases,
      count: availablePurchases.length
    };
  } catch (error) {
    console.error('Error fetching available material purchases:', error);
    throw error;
  }
};

export const manufacturePurchaseService = {
  createPurchase,
  getAllPurchases,
  getPurchaseForSupplier,
  getAvailableMaterialPurchases,
};
