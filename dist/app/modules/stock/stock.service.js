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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StockService = void 0;
const http_status_1 = __importDefault(require("http-status"));
const ApiError_1 = __importDefault(require("../../../errors/ApiError"));
const paginationHelper_1 = require("../../../helpers/paginationHelper");
const stock_model_1 = require("./stock.model");
const createStock = (data) => __awaiter(void 0, void 0, void 0, function* () {
    const stock = yield stock_model_1.Stock.create(data);
    if (!stock) {
        throw new ApiError_1.default(http_status_1.default.BAD_REQUEST, "Failed to create stock");
    }
    return stock;
});
const getAllStocks = (filters, paginationOptions) => __awaiter(void 0, void 0, void 0, function* () {
    const { search_term } = filters, filterData = __rest(filters, ["search_term"]);
    const searchFields = ["supplier_id", "product_id", "stock_manage_status"];
    const andCondition = [];
    // Search term condition
    if (search_term) {
        andCondition.push({
            $or: searchFields.map((field) => ({
                [field]: { $regex: search_term, $options: "i" },
            })),
        });
    }
    // Filter conditions
    if (Object.keys(filterData).length > 0) {
        andCondition.push({
            $and: Object.entries(filterData).map(([field, value]) => ({
                [field]: value,
            })),
        });
    }
    const whereCondition = andCondition.length > 0 ? { $and: andCondition } : {};
    const { page, limit, skip, sort_by, sort_order } = paginationHelper_1.paginationHelper.calculatePagination(paginationOptions);
    const sortConditions = {};
    if (sort_by && sort_order) {
        sortConditions[sort_by] = sort_order;
    }
    const data = yield stock_model_1.Stock.find(whereCondition)
        .sort(Object.assign(Object.assign({}, sortConditions), { createdAt: -1 }))
        .skip(skip)
        .limit(limit);
    const total = yield stock_model_1.Stock.countDocuments(whereCondition);
    return {
        meta: { page, limit, total },
        data,
    };
});
const getSingleStock = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const stock = yield stock_model_1.Stock.findById(id);
    if (!stock) {
        throw new ApiError_1.default(http_status_1.default.NOT_FOUND, "Stock not found");
    }
    return stock;
});
const updateStock = (id, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const updatedStock = yield stock_model_1.Stock.findByIdAndUpdate(id, payload, {
        new: true,
        runValidators: true,
    });
    if (!updatedStock) {
        throw new ApiError_1.default(http_status_1.default.NOT_FOUND, "Stock not found");
    }
    return updatedStock;
});
const deleteStock = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const deletedStock = yield stock_model_1.Stock.findByIdAndDelete(id);
    if (!deletedStock) {
        throw new ApiError_1.default(http_status_1.default.NOT_FOUND, "Stock not found");
    }
    return deletedStock;
});
exports.StockService = {
    createStock,
    getAllStocks,
    getSingleStock,
    updateStock,
    deleteStock,
};
