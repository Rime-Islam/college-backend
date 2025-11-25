import httpStatus from "http-status";
import { ExpenseCategory } from "./expenseCategory.model";
import ApiError from "../../../../errors/ApiError";
import { IExpenseCategoryPayload } from "./expenseCategory.interface";

const createExpenseCategory = async ({
  expense_category_name,
}: IExpenseCategoryPayload) => {
  // Validate
  if (!expense_category_name || typeof expense_category_name !== "string") {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "expense_category_name is required"
    );
  }

  // Check duplicate
  const normalizedName = expense_category_name.trim().toLowerCase();

  const exist = await ExpenseCategory.findOne({
    expense_category_name: { $regex: new RegExp(`^${normalizedName}$`, "i") },
  });

  if (exist) {
    throw new ApiError(
      httpStatus.CONFLICT,
      "expense_category_name already exists"
    );
  }

  // Create
  const result = await ExpenseCategory.create({
    expense_category_name,
  });

  return result;
};

const getAllExpenseCategories = async (
  filters: Record<string, unknown>,
  paginationOptions: any
) => {
  const { page, limit, skip, sortBy, sortOrder } = paginationOptions;

  const andConditions: any[] = [];

  // search support
  if (filters.search_term) {
    andConditions.push({
      expense_category_name: {
        $regex: filters.search_term,
        $options: "i",
      },
    });
  }

  // filter by expense_category_name
  if (filters.expense_category_name) {
    andConditions.push({
      expense_category_name: filters.expense_category_name,
    });
  }

  const whereCondition =
    andConditions.length > 0 ? { $and: andConditions } : {};

  const sortConditions: any = {};
  if (sortBy && sortOrder) {
    sortConditions[sortBy] = sortOrder;
  }

  const data = await ExpenseCategory.find(whereCondition)
    .sort(sortConditions)
    .skip(skip)
    .limit(limit);

  const total = await ExpenseCategory.countDocuments(whereCondition);

  return {
    meta: {
      page,
      limit,
      total,
    },
    data,
  };
};

const getSingleExpenseCategory = async (id: string) => {
  const result = await ExpenseCategory.findById(id);
  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, "Expense category not found!");
  }
  return result;
};

const updateExpenseCategory = async (
  id: string,
  payload: Partial<IExpenseCategoryPayload>
) => {
  if (payload.expense_category_name) {
    const exist = await ExpenseCategory.findOne({
      expense_category_name: payload.expense_category_name,
      _id: { $ne: id },
    });

    if (exist) {
      throw new ApiError(
        httpStatus.CONFLICT,
        "Expense category name already exists!"
      );
    }
  }

  const updated = await ExpenseCategory.findByIdAndUpdate(id, payload, {
    new: true,
    runValidators: true,
  });

  if (!updated) {
    throw new ApiError(httpStatus.NOT_FOUND, "Expense category not found!");
  }

  return updated;
};

const deleteExpenseCategory = async (id: string) => {
  console.log(id);
  const deleted = await ExpenseCategory.findByIdAndDelete(id);
  console.log(deleted);

  if (!deleted) {
    throw new ApiError(httpStatus.NOT_FOUND, "Expense category not found!");
  }

  return deleted;
};

export const ExpenseCategoryService = {
  createExpenseCategory,
  getAllExpenseCategories,
  getSingleExpenseCategory,
  updateExpenseCategory,
  deleteExpenseCategory,
};
