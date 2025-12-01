"use strict";
var __awaiter =
  (this && this.__awaiter) ||
  function (thisArg, _arguments, P, generator) {
    function adopt(value) {
      return value instanceof P
        ? value
        : new P(function (resolve) {
            resolve(value);
          });
    }
    return new (P || (P = Promise))(function (resolve, reject) {
      function fulfilled(value) {
        try {
          step(generator.next(value));
        } catch (e) {
          reject(e);
        }
      }
      function rejected(value) {
        try {
          step(generator["throw"](value));
        } catch (e) {
          reject(e);
        }
      }
      function step(result) {
        result.done
          ? resolve(result.value)
          : adopt(result.value).then(fulfilled, rejected);
      }
      step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
  };
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExpenseCategoryController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(
  require("../../../../shared/sendResponse")
);
const pick_1 = __importDefault(require("../../../../shared/pick"));
const paginationConst_1 = require("../../../../constants/paginationConst");
const expenseCategory_service_1 = require("./expenseCategory.service");
// Create Expense Category
const createExpenseCategory = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const result =
      yield expenseCategory_service_1.ExpenseCategoryService.createExpenseCategory(
        req.body
      );
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.CREATED,
      success: true,
      message: "Expense category created successfully",
      data: result,
    });
  })
);
// Get All Expense Categories
const getAllExpenseCategories = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const filters = (0, pick_1.default)(req.query, ["searchTerm"]);
    const paginationOptions = (0, pick_1.default)(
      req.query,
      paginationConst_1.paginationFields
    );
    const result =
      yield expenseCategory_service_1.ExpenseCategoryService.getAllExpenseCategories(
        filters,
        paginationOptions
      );
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.OK,
      success: true,
      message: "Expense categories fetched successfully",
      meta: result.meta,
      data: result.data,
    });
  })
);
// Get Single Expense Category
const getSingleExpenseCategory = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const result =
      yield expenseCategory_service_1.ExpenseCategoryService.getSingleExpenseCategory(
        req.params.id
      );
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.OK,
      success: true,
      message: "Expense category fetched successfully",
      data: result,
    });
  })
);
// Update Expense Category
const updateExpenseCategory = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const result =
      yield expenseCategory_service_1.ExpenseCategoryService.updateExpenseCategory(
        req.params.id,
        req.body
      );
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.OK,
      success: true,
      message: "Expense category updated successfully",
      data: result,
    });
  })
);
// Delete Expense Category
const deleteExpenseCategory = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    yield expenseCategory_service_1.ExpenseCategoryService.deleteExpenseCategory(
      req.params.id
    );
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.OK,
      success: true,
      message: "Expense category deleted successfully",
      data: "",
    });
  })
);
exports.ExpenseCategoryController = {
  createExpenseCategory,
  getAllExpenseCategories,
  getSingleExpenseCategory,
  updateExpenseCategory,
  deleteExpenseCategory,
};
