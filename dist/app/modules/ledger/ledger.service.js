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
exports.LedgerService = exports.publishLedger = void 0;
const ApiError_1 = __importDefault(require("../../../errors/ApiError"));
const paginationHelper_1 = require("../../../helpers/paginationHelper");
const ledger_model_1 = require("./ledger.model");
const http_status_1 = __importDefault(require("http-status"));
const publishLedger = (payload, session) =>
  __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c;
    if (!payload.ledger_title)
      throw new ApiError_1.default(
        http_status_1.default.BAD_REQUEST,
        "Ledger title is required"
      );
    if (!payload.ledger_category)
      throw new ApiError_1.default(
        http_status_1.default.BAD_REQUEST,
        "Ledger category is required"
      );
    (_a = payload.ledger_credit_amount) !== null && _a !== void 0
      ? _a
      : (payload.ledger_credit_amount = 0);
    (_b = payload.ledger_debit_amount) !== null && _b !== void 0
      ? _b
      : (payload.ledger_debit_amount = 0);
    if (payload.ledger_credit_amount < 0 || payload.ledger_debit_amount < 0) {
      throw new ApiError_1.default(
        http_status_1.default.BAD_REQUEST,
        "Amount cannot be negative"
      );
    }
    // 📌 last ledger for running balance
    const lastLedger = yield ledger_model_1.Ledger.findOne({
      created_by: payload.created_by,
    })
      .sort({ createdAt: -1 })
      .session(session !== null && session !== void 0 ? session : null);
    const previousBalance =
      (_c =
        lastLedger === null || lastLedger === void 0
          ? void 0
          : lastLedger.ledger_balance) !== null && _c !== void 0
        ? _c
        : 0;
    payload.ledger_balance =
      previousBalance +
      (payload.ledger_credit_amount || 0) -
      (payload.ledger_debit_amount || 0);
    //   MUST BE SESSION BASED
    const [ledger] = yield ledger_model_1.Ledger.create([payload], {
      session: session !== null && session !== void 0 ? session : null,
    });
    if (!ledger) throw new ApiError_1.default(500, "Failed to publish ledger");
    return ledger;
  });
exports.publishLedger = publishLedger;
const getAllLedgers = (filters, paginationOptions) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const { searchTerm } = filters,
      filterData = __rest(filters, ["searchTerm"]);
    const searchFields = ["ledger_title", "ledger_notes"];
    const andConditions = [];
    //  Search Term
    if (searchTerm) {
      andConditions.push({
        $or: searchFields.map((field) => ({
          [field]: { $regex: searchTerm, $options: "i" },
        })),
      });
    }
    if (Object.keys(filterData).length) {
      andConditions.push({
        $and: Object.entries(filterData).map(([field, value]) => ({
          [field]: value,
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
    const data = yield ledger_model_1.Ledger.find(whereCondition)
      .sort(Object.assign(Object.assign({}, sortConditions), { createdAt: -1 }))
      .skip(skip)
      .limit(limit);
    const total = yield ledger_model_1.Ledger.countDocuments(whereCondition);
    return {
      meta: { page, limit, total },
      data,
    };
  });
const getSingleLedger = (id) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const ledger = yield ledger_model_1.Ledger.findById(id);
    if (!ledger)
      throw new ApiError_1.default(
        http_status_1.default.NOT_FOUND,
        "Ledger not found"
      );
    return ledger;
  });
const deleteLedger = (id) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const deletedLedger = yield ledger_model_1.Ledger.findByIdAndDelete(id);
    if (!deletedLedger)
      throw new ApiError_1.default(
        http_status_1.default.NOT_FOUND,
        "Ledger not found"
      );
    return deletedLedger;
  });
exports.LedgerService = {
  getAllLedgers,
  getSingleLedger,
  deleteLedger,
};
