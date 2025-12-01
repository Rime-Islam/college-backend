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
var __rest =
  (this && this.__rest) ||
  function (s, e) {
    var t = {};
    for (var p in s)
      if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
      for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
        if (
          e.indexOf(p[i]) < 0 &&
          Object.prototype.propertyIsEnumerable.call(s, p[i])
        )
          t[p[i]] = s[p[i]];
      }
    return t;
  };
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, "__esModule", { value: true });
exports.BankBalanceService = void 0;
const bankBalance_model_1 = require("./bankBalance.model");
const http_status_1 = __importDefault(require("http-status"));
const ApiError_1 = __importDefault(require("../../../../errors/ApiError"));
const paginationHelper_1 = require("../../../../helpers/paginationHelper");
// Create Bank Account
const createBankBalance = (data) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const exists = yield bankBalance_model_1.BankBalanceModel.findOne({
      account_number: data.account_number,
    });
    if (exists) {
      throw new ApiError_1.default(
        http_status_1.default.CONFLICT,
        "Account with this account number already exists"
      );
    }
    const newAccount = yield bankBalance_model_1.BankBalanceModel.create(data);
    return newAccount;
  });
// Get All Bank Accounts (with pagination + filter)
const getAllBankBalances = (filters, paginationOptions) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const { searchTerm } = filters,
      filterData = __rest(filters, ["searchTerm"]);
    const searchFields = ["account_name", "account_number", "bank_name"];
    const andConditions = [];
    if (searchTerm) {
      andConditions.push({
        $or: searchFields.map((field) => ({
          [field]: { $regex: searchTerm, $options: "i" },
        })),
      });
    }
    if (Object.keys(filterData).length) {
      andConditions.push({
        $and: Object.entries(filterData).map(([key, value]) => ({
          [key]: value,
        })),
      });
    }
    const whereCondition =
      andConditions.length > 0 ? { $and: andConditions } : {};
    const { page, limit, skip, sort_by, sort_order } =
      paginationHelper_1.paginationHelper.calculatePagination(
        paginationOptions
      );
    const sortConditions = {};
    if (sort_by && sort_order) sortConditions[sort_by] = sort_order;
    const data = yield bankBalance_model_1.BankBalanceModel.find(
      whereCondition,
      { __v: 0 }
    )
      .sort(sortConditions)
      .skip(skip)
      .limit(limit);
    const total = yield bankBalance_model_1.BankBalanceModel.countDocuments(
      whereCondition
    );
    return {
      meta: { page, limit, total },
      data,
    };
  });
// Get Single Bank Account
const getSingleBankBalance = (id) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const account = yield bankBalance_model_1.BankBalanceModel.findById(id, {
      __v: 0,
    });
    if (!account) {
      throw new ApiError_1.default(
        http_status_1.default.NOT_FOUND,
        "Bank account not found"
      );
    }
    return account;
  });
// Update Bank Info (NOT BALANCE)
const updateInfoBankBalance = (id, payload) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const account = yield bankBalance_model_1.BankBalanceModel.findById(id);
    if (!account) {
      throw new ApiError_1.default(
        http_status_1.default.NOT_FOUND,
        "Bank account not found"
      );
    }
    if (payload.account_number) {
      const exists = yield bankBalance_model_1.BankBalanceModel.findOne({
        account_number: payload.account_number,
        _id: { $ne: id },
      });
      if (exists) {
        throw new ApiError_1.default(
          http_status_1.default.CONFLICT,
          "Another account already uses this account number"
        );
      }
    }
    // Prevent balance update here
    if (payload.bank_balance !== undefined) {
      delete payload.bank_balance;
    }
    const updated =
      yield bankBalance_model_1.BankBalanceModel.findByIdAndUpdate(
        id,
        { $set: payload },
        { new: true, runValidators: true }
      );
    return updated;
  });
// Update Balance ONLY
const updateBalance = (id, newBalance) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const account = yield bankBalance_model_1.BankBalanceModel.findById(id);
    if (!account) {
      throw new ApiError_1.default(
        http_status_1.default.NOT_FOUND,
        "Bank account not found"
      );
    }
    // log: store the records
    account.bank_balance = newBalance;
    yield account.save();
    return account;
  });
// Delete Account
const deleteBankBalance = (id) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const deleted =
      yield bankBalance_model_1.BankBalanceModel.findByIdAndDelete(id);
    if (!deleted) {
      throw new ApiError_1.default(
        http_status_1.default.NOT_FOUND,
        "Bank account not found"
      );
    }
    return deleted;
  });
exports.BankBalanceService = {
  createBankBalance,
  getAllBankBalances,
  getSingleBankBalance,
  updateInfoBankBalance,
  updateBalance,
  deleteBankBalance,
};
