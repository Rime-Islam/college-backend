import httpStatus from "http-status";
import ApiError from "../../../../errors/ApiError";
import { IExpensePayload } from "./expense.interface";
import { Expense } from "./expense.model";
import mongoose, { SortOrder, Types } from "mongoose";
import { ExpenseCategory } from "../expenseCategory/expenseCategory.model";
import { DAMAGE_TITLE } from "./expense.utils";
import { Stock } from "../../stock/stock.model";
import { Product } from "../../product/product/product.model";
import { IPaginationOptions } from "../../../../interfaces/paginationType";
import { paginationHelper } from "../../../../helpers/paginationHelper";

export const createExpense = async (payload: IExpensePayload) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    if (!Types.ObjectId.isValid(payload.expense_category as Types.ObjectId)) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "expense_category must be a valid ObjectId"
      );
    }

    const category = await ExpenseCategory.findById(
      payload.expense_category
    ).session(session);
    if (!category) {
      throw new ApiError(httpStatus.NOT_FOUND, "expense_category not found");
    }

    const isDamage =
      category.expense_category_name?.trim().toLowerCase() === DAMAGE_TITLE;

    if (isDamage) {
      if (!payload.expense_stock_id) {
        throw new ApiError(
          httpStatus.BAD_REQUEST,
          "expense_stock_id is required for damage goods"
        );
      }

      // VALIDATE STOCK ID
      if (!Types.ObjectId.isValid(payload.expense_stock_id as Types.ObjectId)) {
        throw new ApiError(
          httpStatus.BAD_REQUEST,
          "expense_stock_id must be a valid ObjectId"
        );
      }

      const stock = await Stock.findById(payload.expense_stock_id)
        .populate("product_id")
        .session(session);

      if (!stock) {
        throw new ApiError(httpStatus.NOT_FOUND, "Stock not found");
      }

      if (stock.stock_manage_status !== "completed") {
        throw new ApiError(
          httpStatus.BAD_REQUEST,
          "Stock is not completed. Cannot reduce damage quantity."
        );
      }

      if (!stock.product_id) {
        throw new ApiError(httpStatus.NOT_FOUND, "Stock product not found");
      }

      const product = await Product.findById(stock.product_id._id).session(
        session
      );

      if (!product) {
        throw new ApiError(httpStatus.NOT_FOUND, "Product not found");
      }
      payload.expense_product_name = product.product_name;
      const availableQty = Number(product.product_quantity || 0);
      const damageQty = Number(payload.damage_goods_quantity || 0);

      if (Number.isNaN(damageQty) || damageQty <= 0) {
        throw new ApiError(
          httpStatus.BAD_REQUEST,
          "damage_goods_quantity must be a positive number"
        );
      }

      if (availableQty < damageQty) {
        throw new ApiError(
          httpStatus.BAD_REQUEST,
          "Stock quantity not sufficient"
        );
      }

      product.product_quantity = availableQty - damageQty;
      await product.save({ session });
    }

    const [created] = await Expense.create([payload], { session });

    await session.commitTransaction();
    return created;
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
};

const getAllExpenses = async (
  filters: Record<string, unknown>,
  paginationOptions: IPaginationOptions
) => {
  const { page, limit, skip, sort_by, sort_order } =
    paginationHelper.calculatePagination(paginationOptions);
  const andConditions = [];
  const searchFields = ["material_id", "supplier_id"];
  // Search term
  if (filters.search_term) {
    andConditions.push({
      $or: searchFields.map((field) => ({
        [field]: { $regex: filters.search_term, $options: "i" },
      })),
    });
  }

  // Filter by title
  if (filters.expense_title) {
    andConditions.push({
      expense_title: {
        $regex: filters.expense_title as string,
        $options: "i",
      },
    });
  }

  // Filter by category
  if (filters.expense_category) {
    andConditions.push({
      expense_category: filters.expense_category,
    });
  }

  // Filter by date
  if (filters.expense_date) {
    andConditions.push({
      expense_date: filters.expense_date,
    });
  }

  // Final conditions
  const whereCondition =
    andConditions.length > 0 ? { $and: andConditions } : {};

  // Sorting
  const sortConditions: { [key: string]: SortOrder } = {};
  if (sort_by && sort_order) {
    sortConditions[sort_by] = sort_order;
  }

  // Data Fetch
  const data = await Expense.find(whereCondition)
    .populate("expense_category")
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
  const result = await Expense.findById(id).populate("expense_category");

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, "Expense not found!");
  }

  return result;
};

const updateExpense = async (id: string, payload: Partial<IExpensePayload>) => {
  const updated = await Expense.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });

  if (!updated) {
    throw new ApiError(httpStatus.NOT_FOUND, "Expense not found!");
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
