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
exports.BankBalanceController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(
  require("../../../../shared/sendResponse")
);
const bankBalance_service_1 = require("./bankBalance.service");
const pick_1 = __importDefault(require("../../../../shared/pick"));
const paginationConst_1 = require("../../../../constants/paginationConst");
const mongoose_1 = __importDefault(require("mongoose"));
const ApiError_1 = __importDefault(require("../../../../errors/ApiError"));
// Create a new bank account
const createBankBalance = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const result =
      yield bankBalance_service_1.BankBalanceService.createBankBalance(
        req.body
      );
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.CREATED,
      success: true,
      message: "Bank account created successfully",
      data: result,
    });
  })
);
// Get all bank accounts
const getAllBankBalances = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const filters = (0, pick_1.default)(req.query, [
      "account_name",
      "bank_name",
      "searchTerm",
    ]);
    const paginationOptions = (0, pick_1.default)(
      req.query,
      paginationConst_1.paginationFields
    );
    const result =
      yield bankBalance_service_1.BankBalanceService.getAllBankBalances(
        filters,
        paginationOptions
      );
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.OK,
      success: true,
      message: "Bank accounts fetched successfully",
      meta: result.meta,
      data: result.data,
    });
  })
);
// Get single account
const getSingleBankBalance = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const result =
      yield bankBalance_service_1.BankBalanceService.getSingleBankBalance(
        req.params.id
      );
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.OK,
      success: true,
      message: "Bank account fetched successfully",
      data: result,
    });
  })
);
// Update account info (NOT balance)
const updateInfoBankBalance = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const result =
      yield bankBalance_service_1.BankBalanceService.updateInfoBankBalance(
        req.params.id,
        req.body
      );
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.OK,
      success: true,
      message: "Account Info updated successfully",
      data: result,
    });
  })
);
// Change ONLY the balance
const changeBankBalance = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const { id, new_balance } = req.body;
    if (!id || !mongoose_1.default.Types.ObjectId.isValid(id)) {
      throw new ApiError_1.default(400, "Bank account ID is required!");
    }
    if (typeof new_balance !== "number") {
      throw new Error("new_balance must be a number");
    }
    const result = yield bankBalance_service_1.BankBalanceService.updateBalance(
      id,
      new_balance
    );
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.OK,
      success: true,
      message: "Bank balance updated successfully",
      data: result,
    });
  })
);
exports.BankBalanceController = {
  createBankBalance,
  getAllBankBalances,
  getSingleBankBalance,
  updateInfoBankBalance,
  changeBankBalance,
};
