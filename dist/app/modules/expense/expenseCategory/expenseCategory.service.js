"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExpenseCategoryService = void 0;
const http_status_1 = __importDefault(require("http-status"));
const expenseCategory_model_1 = require("./expenseCategory.model");
const ApiError_1 = __importDefault(require("../../../../errors/ApiError"));
const createExpenseCategory = (_a) => __awaiter(void 0, [_a], void 0, function* ({ expense_category_name, }) {
    // Validate
    if (!expense_category_name || typeof expense_category_name !== "string") {
        throw new ApiError_1.default(http_status_1.default.BAD_REQUEST, "expense_category_name is required");
    }
    // Check duplicate
    const normalizedName = expense_category_name.trim().toLowerCase();
    const exist = yield expenseCategory_model_1.ExpenseCategory.findOne({
        expense_category_name: { $regex: new RegExp(`^${normalizedName}$`, "i") },
    });
    if (exist) {
        throw new ApiError_1.default(http_status_1.default.CONFLICT, "expense_category_name already exists");
    }
    // Create
    const result = yield expenseCategory_model_1.ExpenseCategory.create({
        expense_category_name,
    });
    return result;
});
const getAllExpenseCategories = (filters, paginationOptions) => __awaiter(void 0, void 0, void 0, function* () {
    const { page, limit, skip, sortBy, sortOrder } = paginationOptions;
    const andConditions = [];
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
    const whereCondition = andConditions.length > 0 ? { $and: andConditions } : {};
    const sortConditions = {};
    if (sortBy && sortOrder) {
        sortConditions[sortBy] = sortOrder;
    }
    const data = yield expenseCategory_model_1.ExpenseCategory.find(whereCondition)
        .sort(sortConditions)
        .skip(skip)
        .limit(limit);
    const total = yield expenseCategory_model_1.ExpenseCategory.countDocuments(whereCondition);
    return {
        meta: {
            page,
            limit,
            total,
        },
        data,
    };
});
const getSingleExpenseCategory = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield expenseCategory_model_1.ExpenseCategory.findById(id);
    if (!result) {
        throw new ApiError_1.default(http_status_1.default.NOT_FOUND, "Expense category not found!");
    }
    return result;
});
const updateExpenseCategory = (id, payload) => __awaiter(void 0, void 0, void 0, function* () {
    if (payload.expense_category_name) {
        const exist = yield expenseCategory_model_1.ExpenseCategory.findOne({
            expense_category_name: payload.expense_category_name,
            _id: { $ne: id },
        });
        if (exist) {
            throw new ApiError_1.default(http_status_1.default.CONFLICT, "Expense category name already exists!");
        }
    }
    const updated = yield expenseCategory_model_1.ExpenseCategory.findByIdAndUpdate(id, payload, {
        new: true,
        runValidators: true,
    });
    if (!updated) {
        throw new ApiError_1.default(http_status_1.default.NOT_FOUND, "Expense category not found!");
    }
    return updated;
});
const deleteExpenseCategory = (id) => __awaiter(void 0, void 0, void 0, function* () {
    console.log(id);
    const deleted = yield expenseCategory_model_1.ExpenseCategory.findByIdAndDelete(id);
    console.log(deleted);
    if (!deleted) {
        throw new ApiError_1.default(http_status_1.default.NOT_FOUND, "Expense category not found!");
    }
    return deleted;
});
exports.ExpenseCategoryService = {
    createExpenseCategory,
    getAllExpenseCategories,
    getSingleExpenseCategory,
    updateExpenseCategory,
    deleteExpenseCategory,
};
