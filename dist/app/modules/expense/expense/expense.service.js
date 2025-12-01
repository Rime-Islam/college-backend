"use strict";
var __createBinding =
  (this && this.__createBinding) ||
  (Object.create
    ? function (o, m, k, k2) {
        if (k2 === undefined) k2 = k;
        var desc = Object.getOwnPropertyDescriptor(m, k);
        if (
          !desc ||
          ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)
        ) {
          desc = {
            enumerable: true,
            get: function () {
              return m[k];
            },
          };
        }
        Object.defineProperty(o, k2, desc);
      }
    : function (o, m, k, k2) {
        if (k2 === undefined) k2 = k;
        o[k2] = m[k];
      });
var __setModuleDefault =
  (this && this.__setModuleDefault) ||
  (Object.create
    ? function (o, v) {
        Object.defineProperty(o, "default", { enumerable: true, value: v });
      }
    : function (o, v) {
        o["default"] = v;
      });
var __importStar =
  (this && this.__importStar) ||
  (function () {
    var ownKeys = function (o) {
      ownKeys =
        Object.getOwnPropertyNames ||
        function (o) {
          var ar = [];
          for (var k in o)
            if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
          return ar;
        };
      return ownKeys(o);
    };
    return function (mod) {
      if (mod && mod.__esModule) return mod;
      var result = {};
      if (mod != null)
        for (var k = ownKeys(mod), i = 0; i < k.length; i++)
          if (k[i] !== "default") __createBinding(result, mod, k[i]);
      __setModuleDefault(result, mod);
      return result;
    };
  })();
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
exports.ExpenseService = exports.getAllExpenses = void 0;
const http_status_1 = __importDefault(require("http-status"));
const ApiError_1 = __importDefault(require("../../../../errors/ApiError"));
const expense_model_1 = require("./expense.model");
const mongoose_1 = __importStar(require("mongoose"));
const expenseCategory_model_1 = require("../expenseCategory/expenseCategory.model");
const paginationHelper_1 = require("../../../../helpers/paginationHelper");
const expense_utils_1 = __importDefault(require("./expense.utils"));
const ledger_service_1 = require("../../ledger/ledger.service");
const cashBalance_service_1 = require("../../wallet/cashBalance/cashBalance.service");
const handleDamageExpense = (payload, session) =>
  __awaiter(void 0, void 0, void 0, function* () {
    if (!payload.expense_item_type)
      throw new ApiError_1.default(
        400,
        "expense_item_type is required for damage goods"
      );
    if (!payload.expense_item_id)
      throw new ApiError_1.default(
        400,
        "expense_item_id is required for damage goods"
      );
    if (!mongoose_1.Types.ObjectId.isValid(payload.expense_item_id))
      throw new ApiError_1.default(
        400,
        "expense_item_id must be a valid ObjectId"
      );
    const damageQty = expense_utils_1.default.validateDamageQty(
      payload.damage_goods_quantity
    );
    if (payload.expense_item_type === "stock") {
      return expense_utils_1.default.handleStockDamage(
        payload,
        damageQty,
        session
      );
    }
    if (payload.expense_item_type === "manufacture_purchase") {
      return expense_utils_1.default.handleMaterialDamage(
        payload,
        damageQty,
        session
      );
    }
    throw new ApiError_1.default(
      400,
      "expense_item_type must be either 'stock' or 'manufacture_purchase'"
    );
  });
const createExpense = (payload) =>
  __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const session = yield mongoose_1.default.startSession();
    let loss;
    try {
      session.startTransaction();
      // Validate category
      if (!mongoose_1.Types.ObjectId.isValid(payload.expense_category))
        throw new ApiError_1.default(
          400,
          "expense_category must be a valid ObjectId"
        );
      const category = yield expenseCategory_model_1.ExpenseCategory.findById(
        payload.expense_category
      ).session(session);
      if (!category)
        throw new ApiError_1.default(404, "expense_category not found");
      const isDamage =
        ((_a = category.expense_category_name) === null || _a === void 0
          ? void 0
          : _a.trim().toLowerCase()) ===
        expense_utils_1.default.DAMAGE_TITLE.trim().toLowerCase();
      if (isDamage) {
        loss = yield handleDamageExpense(payload, session);
      }
      // Save expense
      const [created] = yield expense_model_1.Expense.create([payload], {
        session,
      });
      const lossAmount = isDamage
        ? loss === null || loss === void 0
          ? void 0
          : loss.cost
        : ((created === null || created === void 0
            ? void 0
            : created.damage_goods_quantity) || 0) * created.expense_amount;
      if (isDamage && (typeof lossAmount !== "number" || lossAmount < 1)) {
        throw new ApiError_1.default(
          400,
          "stoke or purchase expense_amount must be a number"
        );
      }
      (0, cashBalance_service_1.makePayment)(
        {
          wallet_type: payload.payment_by,
          balance_type: "credit",
          bank_id: payload.bank_id,
          amount: lossAmount || 0,
        },
        session
      );
      const expense_category =
        (isDamage
          ? payload.expense_item_type
          : category.expense_category_name) || "Expense";
      yield (0, ledger_service_1.publishLedger)(
        {
          ledger_category: expense_category,
          ledger_title: payload.expense_title || "From Expense",
          payment_by: payload.payment_by,
          created_by: new mongoose_1.Types.ObjectId("69259a48fc44c735366db382"), //note: after role base auth system make it dynamic
          ledger_credit_amount:
            loss === null || loss === void 0 ? void 0 : loss.cost,
          ledger_notes: payload.expense_note,
        },
        session
      );
      yield session.commitTransaction();
      return created;
    } catch (err) {
      yield session.abortTransaction();
      throw err;
    } finally {
      session.endSession();
    }
  });
const getAllExpenses = (filters, paginationOptions) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const { page, limit, skip, sort_by, sort_order } =
      paginationHelper_1.paginationHelper.calculatePagination(
        paginationOptions
      );
    const andConditions = [];
    const searchableFields = [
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
    if (filters.expense_category) {
      andConditions.push({
        expense_category: filters.expense_category,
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
    const sortConditions = {};
    if (sort_by && sort_order) {
      sortConditions[sort_by] = sort_order;
    } else {
      sortConditions["createdAt"] = -1;
    }
    const data = yield expense_model_1.Expense.find(whereCondition, {
      __v: 0,
      updatedAt: 0,
    })
      .populate("expense_item_id", { updatedAt: 0, __v: 0 })
      .populate("expense_category", {
        updatedAt: 0,
        __v: 0,
        _id: 0,
        createdAt: 0,
      })
      .sort(sortConditions)
      .skip(skip)
      .limit(limit);
    console.log(data);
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
exports.getAllExpenses = getAllExpenses;
const getSingleExpense = (id) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const result = yield expense_model_1.Expense.findById(id).populate(
      "expense_category"
    );
    if (!result) {
      throw new ApiError_1.default(
        http_status_1.default.NOT_FOUND,
        "Expense not found!"
      );
    }
    return result;
  });
const updateExpense = (id, payload) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const expense = yield expense_model_1.Expense.findById(id).populate(
      "expense_item_id"
    );
    if (!expense) {
      throw new ApiError_1.default(
        http_status_1.default.NOT_FOUND,
        "Expense not found!"
      );
    }
    const updated = yield expense_model_1.Expense.findByIdAndUpdate(
      expense._id,
      Object.assign({}, payload)
    ).populate("expense_item_id");
    if (!updated) {
      throw new ApiError_1.default(
        http_status_1.default.NOT_FOUND,
        "Expense Update failed!"
      );
    }
    return updated;
  });
const deleteExpense = (id) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const deleted = yield expense_model_1.Expense.findByIdAndDelete(id);
    if (!deleted) {
      throw new ApiError_1.default(
        http_status_1.default.NOT_FOUND,
        "Expense not found!"
      );
    }
    return deleted;
  });
exports.ExpenseService = {
  createExpense,
  getAllExpenses: exports.getAllExpenses,
  getSingleExpense,
  updateExpense,
  deleteExpense,
};
