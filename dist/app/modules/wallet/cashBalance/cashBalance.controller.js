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
exports.CashBalanceController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const cashBalance_service_1 = require("./cashBalance.service");
const catchAsync_1 = __importDefault(require("../../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../../shared/sendResponse"));
const ApiError_1 = __importDefault(require("../../../../errors/ApiError"));
//  Create Cash Balance (only once)
const createCashBalance = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield cashBalance_service_1.CashBalanceService.createCashBalance(req.body);
    (0, sendResponse_1.default)(res, {
        status_code: http_status_1.default.CREATED,
        success: true,
        message: "Cash balance initialized successfully",
        data: result,
    });
}));
//  Get Cash Balance
const getCashBalance = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield cashBalance_service_1.CashBalanceService.getCashBalance();
    (0, sendResponse_1.default)(res, {
        status_code: http_status_1.default.OK,
        success: true,
        message: "Cash balance fetched successfully",
        data: result,
    });
}));
//   Update Cash Balance
// const updateCashBalance = catchAsync(async (req: Request, res: Response) => {
//   const result = await CashBalanceService.updateCashBalance(req.body);
//   sendResponse(res, {
//     status_code: httpStatus.OK,
//     success: true,
//     message: "Cash balance updated successfully",
//     data: result,
//   });
// });
//   Increase or Decrease Cash Balance
const changeCashBalance = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { new_balance } = req.body;
    if (!new_balance && new_balance !== 0) {
        throw new ApiError_1.default(400, "Balance value is required!");
    }
    if (typeof new_balance !== "number") {
        throw new ApiError_1.default(400, "Balance must be a valid number!");
    }
    const result = yield cashBalance_service_1.CashBalanceService.changeBalance(new_balance);
    (0, sendResponse_1.default)(res, {
        status_code: http_status_1.default.OK,
        success: true,
        message: "Cash balance updated successfully",
        data: result,
    });
}));
exports.CashBalanceController = {
    createCashBalance,
    getCashBalance,
    // updateCashBalance,
    changeCashBalance,
};
