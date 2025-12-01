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
import { publishLedger } from "../../ledger/ledger.service";
import { ManufactureMaterial } from "../manufactureMaterial/manufactureMaterial.model";

const createPurchase = async (
  data: IManufacturePurchasePayload & { auth_user_id: string }
) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Check if material exists
    const material = await ManufactureMaterial.findById(
      data.material_id
    ).session(session);
    if (!material) throw new ApiError(400, "Material Not Found");

    // Check if supplier exists
    const supplier = await SupplierModel.findById(data.supplier_id).session(
      session
    );
    if (!supplier) throw new ApiError(404, "Supplier not found");

    // Check if any purchase exists for this material
    const existingPurchase = await ManufacturePurchase.findOne({
      material_id: data.material_id,
    }).session(session);

    let purchase;
    const isFirstPurchase = !existingPurchase;

    if (isFirstPurchase) {
      // First purchase for this material
      const [newPurchase] = await ManufacturePurchase.create(
        [
          {
            ...data,
            remaining_quantity: data.manufacture_purchase_quantity,
          },
        ],
        { session }
      );
      if (!newPurchase) throw new ApiError(400, "Failed to create Purchase");
      purchase = newPurchase;

      // Update material with initial values
      await ManufactureMaterial.findByIdAndUpdate(
        data.material_id,
        {
          $set: {
            average_buying_price: data.buying_price,
            manufacture_material_quantity: data.manufacture_purchase_quantity,
          },
        },
        { session }
      );
    } else {
      // Subsequent purchase for this material
      const [newPurchase] = await ManufacturePurchase.create(
        [
          {
            ...data,
            remaining_quantity: data.manufacture_purchase_quantity,
          },
        ],
        { session }
      );
      if (!newPurchase) throw new ApiError(400, "Failed to create Purchase");
      purchase = newPurchase;

      // Calculate new average price
      const existingAvgPrice = material.average_buying_price || 0;
      const existingQty = material.manufacture_material_quantity || 0;
      const newQty = data.manufacture_purchase_quantity;
      const newPrice = data.buying_price;

      const totalQty = existingQty + newQty;
      const newAveragePrice =
        (existingAvgPrice * existingQty + newPrice * newQty) / totalQty;

      // Update material with new averages
      await ManufactureMaterial.findByIdAndUpdate(
        data.material_id,
        {
          $set: {
            average_buying_price: newAveragePrice,
            manufacture_material_quantity: totalQty,
          },
        },
        { session }
      );
    }

    // Update supplier balance
    const qty = purchase.manufacture_purchase_quantity;
    const total_cost = purchase.buying_price * qty;
    const updated_balance = (supplier.account_balance ?? 0) + total_cost;

    await SupplierModel.findByIdAndUpdate(
      purchase.supplier_id,
      {
        $set: { account_balance: updated_balance },
      },
      { session }
    );

    // Create ledger entry
    const notes = [
      `Purchase: ${material.manufacture_material_name}`,
      `Qty: ${qty} × ${purchase.buying_price} = ${total_cost}`,
      `Supplier: ${supplier.supplier_name}`,
    ];
    // if (data.note) notes.push(`Note: ${data.note}`);

    await publishLedger(
      {
        ledger_category: "manufacture_purchase",
        ledger_title: "Material Purchase",
        ledger_debit_amount: total_cost,
        ledger_item_name: material.manufacture_material_name,
        payment_by: data.payment_by || "pending",
        created_by: data.auth_user_id,
        ledger_notes: notes.join("\n"),
      },
      session
    );

    await session.commitTransaction();
    session.endSession();

    return purchase;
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
console.log(searchTerm)
  // const searchFields = ["material_id", "supplier_id"];
  const andCondition = [];

  // if (searchTerm) {
  //   andCondition.push({
  //     $or: searchFields.map((field) => ({
  //       [field]: { $regex: searchTerm, $options: "i" },
  //     })),
  //   });
  // }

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
    .populate("material_id", { _id: 0, __v: 0 })
    .populate("supplier_id", {
      _id: 0,
      account_balance: 0,
      createdAt: 0,
      updatedAt: 0,
      __v: 0,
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
