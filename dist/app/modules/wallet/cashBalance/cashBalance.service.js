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
exports.CashBalanceService = exports.makePayment = void 0;
const http_status_1 = __importDefault(require("http-status"));
const ApiError_1 = __importDefault(require("../../../../errors/ApiError"));
const cashBalance_model_1 = require("./cashBalance.model");
const bankBalance_model_1 = require("../bankBalance/bankBalance.model");
// Get Cash Balance (single document)
const getCashBalance = () => __awaiter(void 0, void 0, void 0, function* () {
    const cashBalance = yield cashBalance_model_1.CashBalanceModel.findOne({}, { __v: 0 });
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
    const existing = yield cashBalance_model_1.CashBalanceModel.findOne({}, { __v: 0 });
    if (!existing) {
        throw new ApiError_1.default(http_status_1.default.NOT_FOUND, "Cash balance not found");
    }
    existing.cash_balance = balance;
    yield existing.save();
    return existing;
});
const makePayment = (payload, session) => __awaiter(void 0, void 0, void 0, function* () {
    const { wallet_type, balance_type, bank_id, amount } = payload;
    if (wallet_type === "bank") {
        if (!bank_id) {
            throw new ApiError_1.default(400, "Bank ID is required for bank payment");
        }
        const bank = yield bankBalance_model_1.BankBalanceModel.findById(bank_id).session(session);
        if (!bank) {
            throw new ApiError_1.default(404, "Bank account not found");
        }
        let new_balance;
        if (balance_type === "credit") {
            new_balance = bank.bank_balance + amount;
        }
        else {
            new_balance = bank.bank_balance - amount;
            if (new_balance < 0) {
                throw new ApiError_1.default(400, "Insufficient bank balance");
            }
        }
        yield bankBalance_model_1.BankBalanceModel.findByIdAndUpdate(bank_id, { $set: { bank_balance: new_balance } }, { session });
        return {
            wallet_type: "bank",
            account_name: bank.account_name,
            previous_balance: bank.bank_balance,
            new_balance,
            transaction_amount: amount,
            balance_type,
        };
    }
    else {
        const cash = yield cashBalance_model_1.CashBalanceModel.findOne().session(session);
        if (!cash) {
            throw new ApiError_1.default(404, "Cash balance not found");
        }
        let new_balance;
        if (balance_type === "credit") {
            new_balance = cash.cash_balance + amount;
        }
        else {
            new_balance = cash.cash_balance - amount;
            if (new_balance < 0) {
                throw new ApiError_1.default(400, "Insufficient cash balance");
            }
        }
        yield cashBalance_model_1.CashBalanceModel.findOneAndUpdate({}, { $set: { cash_balance: new_balance } }, { session });
        return {
            previous_balance: cash.cash_balance,
            new_balance,
            transaction_amount: amount,
            balance_type,
        };
    }
});
exports.makePayment = makePayment;
exports.CashBalanceService = {
    getCashBalance,
    createCashBalance,
    // updateCashBalance,
    changeBalance,
};
