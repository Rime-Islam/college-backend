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
exports.StockController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const pick_1 = __importDefault(require("../../../shared/pick"));
const paginationConst_1 = require("../../../constants/paginationConst");
const stock_service_1 = require("./stock.service");
// Create Stock
const createStock = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield stock_service_1.StockService.createStock(req.body);
    (0, sendResponse_1.default)(res, {
        status_code: http_status_1.default.OK,
        success: true,
        message: "Stock created successfully",
        data: result,
    });
}));
// Get All Stocks
const getAllStocks = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const filters = (0, pick_1.default)(req.query, ["supplier_id", "product_id", "stock_manage_status"]);
    const paginationOptions = (0, pick_1.default)(req.query, paginationConst_1.paginationFields);
    const result = yield stock_service_1.StockService.getAllStocks(filters, paginationOptions);
    (0, sendResponse_1.default)(res, {
        status_code: http_status_1.default.OK,
        success: true,
        message: "Stocks fetched successfully",
        meta: result.meta,
        data: result.data,
    });
}));
// Get Single Stock
const getSingleStock = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const result = yield stock_service_1.StockService.getSingleStock((_a = req === null || req === void 0 ? void 0 : req.params) === null || _a === void 0 ? void 0 : _a.id);
    (0, sendResponse_1.default)(res, {
        status_code: http_status_1.default.OK,
        success: true,
        message: "Stock fetched successfully",
        data: result,
    });
}));
// Update Stock
const updateStock = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const result = yield stock_service_1.StockService.updateStock((_a = req === null || req === void 0 ? void 0 : req.params) === null || _a === void 0 ? void 0 : _a.id, req.body);
    (0, sendResponse_1.default)(res, {
        status_code: http_status_1.default.OK,
        success: true,
        message: "Stock updated successfully",
        data: result,
    });
}));
// Delete Stock
const deleteStock = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    yield stock_service_1.StockService.deleteStock((_a = req === null || req === void 0 ? void 0 : req.params) === null || _a === void 0 ? void 0 : _a.id);
    (0, sendResponse_1.default)(res, {
        status_code: http_status_1.default.OK,
        success: true,
        message: "Stock deleted successfully",
        data: '',
    });
}));
exports.StockController = {
    createStock,
    getAllStocks,
    getSingleStock,
    updateStock,
    deleteStock,
};
