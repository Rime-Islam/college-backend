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
import { makePayment } from "../../wallet/cashBalance/cashBalance.service";

const createPurchase = async (
  data: IManufacturePurchasePayload & { auth_user_id: string }
) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const [purchase] = await ManufacturePurchase.create([data], { session });
    if (!purchase) throw new ApiError(400, "Failed to create Purchase");

    const qty = purchase.manufacture_purchase_quantity;
    const total_cost = purchase.buying_price * qty;

    const material = await ManufactureMaterial.findById(
      purchase.material_id
    ).session(session);
    if (!material) throw new ApiError(400, "Material Not Found");

    const supplier = await SupplierModel.findById(purchase.supplier_id).session(
      session
    );
    if (!supplier) throw new ApiError(404, "Supplier not found");

    const updated_balance = (supplier.account_balance ?? 0) + total_cost;
    const account_type = updated_balance > 0 ? "to_pay" : "to_receive";

    await SupplierModel.findByIdAndUpdate(
      purchase.supplier_id,
      {
        $set: { account_balance: updated_balance, account_type },
        $push: { sold_materials: purchase._id },
      },
      { session }
    );

    let paymentResult = null;
    if (data.payment_by && data.balance_type) {
      paymentResult = await makePayment(
        {
          wallet_type: data.payment_by,
          balance_type: data.balance_type,
          bank_id: data.bank_id,
          amount: total_cost,
          note: data.note || "Manufacture Purchase Done",
        },
        data.auth_user_id,
        session
      );
    }

    const notes = [
      `Purchase: ${material.manufacture_material_name}`,
      `Qty: ${qty} × ${purchase.buying_price} = ${total_cost}`,
      `Supplier: ${supplier.supplier_name}`,
      `Payment: ${data.payment_by || "N/A"} - ${data.balance_type || "N/A"}`,
    ];
    if (data.note) notes.push(`Note: ${data.note}`);
    if (paymentResult) {
      notes.push(`Wallet: ${paymentResult.account_name}`);
      notes.push(
        `Balance: ${paymentResult.previous_balance} → ${paymentResult.new_balance}`
      );
    }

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

    return;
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
