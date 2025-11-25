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
exports.ExpenseService = void 0;
const http_status_1 = __importDefault(require("http-status"));
const ApiError_1 = __importDefault(require("../../../../errors/ApiError"));
const expense_model_1 = require("./expense.model");
const createExpense = (payload) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield expense_model_1.Expense.create(payload);
    return result;
});
const getAllExpenses = (filters, paginationOptions) => __awaiter(void 0, void 0, void 0, function* () {
    const { page, limit, skip, sortBy, sortOrder } = paginationOptions;
    const andConditions = [];
    // Search term
    if (filters.search_term) {
        andConditions.push({
            $or: [
                {
                    expense_title: {
                        $regex: filters.search_term,
                        $options: "i",
                    },
                },
                {
                    expense_note: {
                        $regex: filters.search_term,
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
                $regex: filters.expense_title,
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
    const whereCondition = andConditions.length > 0 ? { $and: andConditions } : {};
    // Sorting
    const sortConditions = {};
    if (sortBy && sortOrder) {
        sortConditions[sortBy] = sortOrder;
    }
    // Data Fetch
    const data = yield expense_model_1.Expense.find(whereCondition)
        .populate("expense_category")
        .sort(sortConditions)
        .skip(skip)
        .limit(limit);
    const total = yield expense_model_1.Expense.countDocuments(whereCondition);
    return {
        meta: {
            page,
            limit,
            total,
        },
        data,
    };
});
const getSingleExpense = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield expense_model_1.Expense.findById(id).populate("expense_category");
    if (!result) {
        throw new ApiError_1.default(http_status_1.default.NOT_FOUND, "Expense not found!");
    }
    return result;
});
const updateExpense = (id, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const updated = yield expense_model_1.Expense.findByIdAndUpdate(id, payload, {
        new: true,
        runValidators: true,
    });
    if (!updated) {
        throw new ApiError_1.default(http_status_1.default.NOT_FOUND, "Expense not found!");
    }
    return updated;
});
const deleteExpense = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const deleted = yield expense_model_1.Expense.findByIdAndDelete(id);
    if (!deleted) {
        throw new ApiError_1.default(http_status_1.default.NOT_FOUND, "Expense not found!");
    }
    return deleted;
});
exports.ExpenseService = {
    createExpense,
    getAllExpenses,
    getSingleExpense,
    updateExpense,
    deleteExpense,
};
