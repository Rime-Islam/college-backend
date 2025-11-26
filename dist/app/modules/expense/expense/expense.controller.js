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
exports.ExpenseController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../../shared/sendResponse"));
const pick_1 = __importDefault(require("../../../../shared/pick"));
const paginationConst_1 = require("../../../../constants/paginationConst");
const expense_service_1 = require("./expense.service");
// Create Expense
const createExpense = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const data = {
        expense_title: req.body.expense_title,
        expense_date: req.body.expense_date,
        expense_category: req.body.expense_category,
        expense_amount: req.body.expense_amount,
        expense_note: req.body.expense_note,
        damage_goods_quantity: req.body.damage_goods_quantity,
        expense_item_type: req.body.expense_item_type,
        expense_item_id: req.body.expense_item_id,
        created_by: ((_a = req.user) === null || _a === void 0 ? void 0 : _a.id) || req.body.created_by,
    };
    const result = yield expense_service_1.ExpenseService.createExpense(data);
    (0, sendResponse_1.default)(res, {
        status_code: http_status_1.default.CREATED,
        success: true,
        message: "Expense created successfully",
        data: result,
    });
}));
// Get All Expenses
const getAllExpenses = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const filters = (0, pick_1.default)(req.query, [
        "expense_date",
        "expense_product_name",
        "category_id",
        "payment_method",
        "search_term",
    ]);
    const paginationOptions = (0, pick_1.default)(req.query, paginationConst_1.paginationFields);
    const result = yield expense_service_1.ExpenseService.getAllExpenses(filters, paginationOptions);
    (0, sendResponse_1.default)(res, {
        status_code: http_status_1.default.OK,
        success: true,
        message: "Expenses fetched successfully",
        meta: result.meta,
        data: result.data,
    });
}));
// Get Single Expense
const getSingleExpense = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield expense_service_1.ExpenseService.getSingleExpense(req.params.id);
    (0, sendResponse_1.default)(res, {
        status_code: http_status_1.default.OK,
        success: true,
        message: "Expense fetched successfully",
        data: result,
    });
}));
// Update Expense
const updateExpense = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const data = Object.assign(Object.assign(Object.assign({}, (req.body.expense_title && { expense_title: req.body.expense_title })), (req.body.expense_amount && { expense_amount: req.body.expense_amount })), (req.body.expense_note && { expense_note: req.body.expense_note }));
    const result = yield expense_service_1.ExpenseService.updateExpense(req.params.id, data);
    (0, sendResponse_1.default)(res, {
        status_code: http_status_1.default.OK,
        success: true,
        message: "Expense updated successfully",
        data: result,
    });
}));
// Delete Expense
const deleteExpense = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    yield expense_service_1.ExpenseService.deleteExpense(req.params.id);
    (0, sendResponse_1.default)(res, {
        status_code: http_status_1.default.OK,
        success: true,
        message: "Expense deleted successfully",
        data: "",
    });
}));
exports.ExpenseController = {
    createExpense,
    getAllExpenses,
    getSingleExpense,
    updateExpense,
    deleteExpense,
};
