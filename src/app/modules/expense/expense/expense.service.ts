import httpStatus from "http-status";
import ApiError from "../../../../errors/ApiError";
import { TExpensePayload } from "./expense.interface";
import { Expense } from "./expense.model";

const createExpense = async (payload: TExpensePayload) => {
  const result = await Expense.create(payload);
  return result;
};

const getAllExpenses = async (
  filters: Record<string, unknown>,
  paginationOptions: any
) => {
  const { page, limit, skip, sortBy, sortOrder } = paginationOptions;

  const andConditions: any[] = [];

  // Search term
  if (filters.search_term) {
    andConditions.push({
      $or: [
        {
          expense_title: {
            $regex: filters.search_term as string,
            $options: "i",
          },
        },
        {
          expense_note: {
            $regex: filters.search_term as string,
            $options: "i",
          },
        },
      ],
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
  const sortConditions: any = {};
  if (sortBy && sortOrder) {
    sortConditions[sortBy] = sortOrder;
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

const updateExpense = async (id: string, payload: Partial<TExpensePayload>) => {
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
