import httpStatus from "http-status";
import ApiError from "../../../../errors/ApiError";
import {
  IExpensePayload,
  IExpenseUpdatePayload,
  TExpenseFilters,
} from "./expense.interface";
import { Expense } from "./expense.model";
import mongoose, { ClientSession, SortOrder, Types } from "mongoose";
import { ExpenseCategory } from "../expenseCategory/expenseCategory.model";

import { IPaginationOptions } from "../../../../interfaces/paginationType";
import { paginationHelper } from "../../../../helpers/paginationHelper";
import ExpenseUtils from "./expense.utils";

import handleWallet, { IWalletParams } from "../../wallet/wallet.service";

const handleDamageExpense = async (
  payload: IExpensePayload,
  session: ClientSession
) => {
  if (!payload.expense_item_type)
    throw new ApiError(400, "expense_item_type is required for damage goods");

  if (!payload.expense_item_id)
    throw new ApiError(400, "expense_item_id is required for damage goods");

  if (!Types.ObjectId.isValid(payload.expense_item_id as Types.ObjectId))
    throw new ApiError(400, "expense_item_id must be a valid ObjectId");

  const damageQty = ExpenseUtils.validateDamageQty(
    payload.damage_goods_quantity
  );

  if (payload.expense_item_type === "stock") {
    return ExpenseUtils.handleStockDamage(payload, damageQty, session);
  }

  if (payload.expense_item_type === "purchase") {
    return ExpenseUtils.handleMaterialDamage(payload, damageQty, session);
  }

  throw new ApiError(
    400,
    "expense_item_type must be either 'stock' or 'purchase'"
  );
};

const createExpense = async (payload: IExpensePayload & IWalletParams) => {
  const session = await mongoose.startSession();
  let loss: { quantity: number; cost: number } | undefined;

  try {
    session.startTransaction();

    // Validate category
    if (!Types.ObjectId.isValid(payload.expense_category_id as Types.ObjectId))
      throw new ApiError(400, "expense_category_id must be a valid ObjectId");

    const category = await ExpenseCategory.findById(
      payload.expense_category_id
    ).session(session);

    if (!category) throw new ApiError(404, "expense_category_id not found");

    const isDamage =
      category.expense_category_name?.trim().toLowerCase() ===
      ExpenseUtils.DAMAGE_TITLE.trim().toLowerCase();

    if (isDamage) {
      loss = await handleDamageExpense(payload, session);
    } else {
      payload = {
        ...payload,
        damage_goods_quantity: undefined,
        expense_item_id: undefined,
        expense_item_type: undefined,
      };
    }
    console.log(loss);
    // Save expense
    const [created] = await Expense.create(
      [{ ...payload, expense_amount: loss?.cost || payload.expense_amount }],
      { session }
    );

    const lossAmount = isDamage ? loss?.cost : created.expense_amount;

    if (isDamage && (!lossAmount || lossAmount < 1)) {
      throw new ApiError(
        400,
        "Stock or purchase expense_amount must be a valid number"
      );
    }
    if (!lossAmount)
      throw new ApiError(
        httpStatus.INTERNAL_SERVER_ERROR,
        "Expense Amount Not "
      );

    await handleWallet(
      {
        payment_type: payload.payment_type,
        balance_type: "deduct",
        bank_id: (payload as any)?.bank_id,
        add_remove_balance: lossAmount,
        balance_note:
          payload?.balance_note || created.expense_note || "From Expense",
        updated_by: payload.created_by,
      },
      session
    );

    await session.commitTransaction();
    return created;
  } catch (err) {
    // Prevent double abort
    if (session.inTransaction()) {
      await session.abortTransaction();
      session.endSession();
    }
    throw err;
  } finally {
    session.endSession();
  }
};

export const getAllExpenses = async (
  filters: TExpenseFilters,
  paginationOptions: IPaginationOptions
) => {
  const { page, limit, skip, sort_by, sort_order } =
    paginationHelper.calculatePagination(paginationOptions);

  const andConditions = [];

  const searchableFields: string[] = [
    "expense_product_name",
    "payment_method",
    "expense_item_type",
    "expense_title",
  ];

  if (filters.searchTerm) {
    const searchTerm = filters.searchTerm;

    andConditions.push({
      $or: searchableFields.map((field) => ({
        [field]: {
          $regex: searchTerm,
          $options: "i",
        },
      })),
    });
  }

  if (filters.expense_title) {
    andConditions.push({
      expense_title: {
        $regex: filters.expense_title,
        $options: "i",
      },
    });
  }

  if (filters.expense_category_id) {
    andConditions.push({
      expense_category_id: filters.expense_category_id,
    });
  }

  if (filters.expense_date) {
    andConditions.push({
      expense_date: filters.expense_date,
    });
  }

  if (filters.payment_method) {
    andConditions.push({
      payment_method: filters.payment_method,
    });
  }

  if (filters.expense_item_type) {
    andConditions.push({
      expense_item_type: filters.expense_item_type,
    });
  }

  const whereCondition =
    andConditions.length > 0 ? { $and: andConditions } : {};

  const sortConditions: { [key: string]: SortOrder } = {};

  if (sort_by && sort_order) {
    sortConditions[sort_by] = sort_order;
  } else {
    sortConditions["createdAt"] = -1;
  }

  const data = await Expense.find(whereCondition, { __v: 0, updatedAt: 0 })
    .populate({
      path: "expense_item_id",
      select: "-updatedAt -__v",
    })
    .populate("expense_category_id", {
      updatedAt: 0,
      __v: 0,
      _id: 0,
      createdAt: 0,
    })
    .sort(sortConditions)
    .skip(skip)
    .limit(limit);
  const total = await Expense.countDocuments(whereCondition);

  return {
    meta: {
      page,
      limit,
      total,
    },
    data,
  };
};

const getSingleExpense = async (id: string) => {
  const result = await Expense.findById(id).populate("expense_category_id");

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, "Expense not found!");
  }

  return result;
};

const updateExpense = async (
  id: string,
  payload: Partial<IExpenseUpdatePayload>
) => {
  const expense = await Expense.findById(id).populate("expense_item_id");
  if (!expense) {
    throw new ApiError(httpStatus.NOT_FOUND, "Expense not found!");
  }
  const updated = await Expense.findByIdAndUpdate(expense._id, {
    ...payload,
  }).populate("expense_item_id");

  if (!updated) {
    throw new ApiError(httpStatus.NOT_FOUND, "Expense Update failed!");
  }

  return updated;
};

const deleteExpense = async (id: string) => {
  const deleted = await Expense.findByIdAndDelete(id);

  if (!deleted) {
    throw new ApiError(httpStatus.NOT_FOUND, "Expense not found!");
  }

  return deleted;
};

export const ExpenseService = {
  createExpense,
  getAllExpenses,
  getSingleExpense,
  updateExpense,
  deleteExpense,
};
