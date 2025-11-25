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
exports.CashBalanceService = void 0;
const http_status_1 = __importDefault(require("http-status"));
const ApiError_1 = __importDefault(require("../../../../errors/ApiError"));
const cashBalance_model_1 = require("./cashBalance.model");
// Get Cash Balance (single document)
const getCashBalance = () => __awaiter(void 0, void 0, void 0, function* () {
    const cashBalance = yield cashBalance_model_1.CashBalanceModel.findOne({}, { "__v": 0 });
    if (!cashBalance) {
        throw new ApiError_1.default(http_status_1.default.NOT_FOUND, "Cash balance not found");
    }
    return cashBalance;
});
// Create Cash Balance (cannot include balance)
const createCashBalance = (data) => __awaiter(void 0, void 0, void 0, function* () {
    const existing = yield cashBalance_model_1.CashBalanceModel.findOne();
    if (existing) {
        throw new ApiError_1.default(http_status_1.default.BAD_REQUEST, "Cash balance already exists! Use /balance instead.");
    }
    // Prevent setting balance inside create
    if (data.cash_balance !== undefined) {
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        delete data.cash_balance;
    }
    const created = yield cashBalance_model_1.CashBalanceModel.create({
        cash_balance: 0, // always starts at zero
    });
    return created;
});
// Update fields EXCEPT balance
// const updateCashBalance = async (payload: Partial<ICashBalance>) => {
//   const existing = await CashBalanceModel.findOne();
//   if (!existing) {
//     throw new ApiError(httpStatus.NOT_FOUND, "Cash balance not found");
//   }
//   //  DO NOT update balance here
//   if (payload.cashBalance !== undefined) {
//     delete payload.cashBalance;
//   }
//   const updated = await CashBalanceModel.findByIdAndUpdate(
//     existing._id,
//     { $set: payload },
//     { new: true, runValidators: true }
//   );
//   return updated;
// };
// Change balance (only allowed route)
const changeBalance = (balance) => __awaiter(void 0, void 0, void 0, function* () {
    const existing = yield cashBalance_model_1.CashBalanceModel.findOne({}, { "__v": 0 });
    if (!existing) {
        throw new ApiError_1.default(http_status_1.default.NOT_FOUND, "Cash balance not found");
    }
    existing.cash_balance = balance;
    yield existing.save();
    return existing;
});
exports.CashBalanceService = {
    getCashBalance,
    createCashBalance,
    // updateCashBalance,
    changeBalance,
};
