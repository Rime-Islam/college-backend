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
exports.SupplierController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const supplier_service_1 = require("./supplier.service");
const pick_1 = __importDefault(require("../../../shared/pick"));
const paginationConst_1 = require("../../../constants/paginationConst");
const supplier_const_1 = require("./supplier.const");
// Create Supplier
const createSupplier = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const supplierInfo = req.body;
    const result = yield supplier_service_1.SupplierService.createSupplier(supplierInfo);
    (0, sendResponse_1.default)(res, {
        status_code: http_status_1.default.CREATED,
        success: true,
        message: "Supplier created successfully",
        data: result,
    });
}));
// Get Suppliers with filtering and pagination
const getSuppliers = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const relation = (0, pick_1.default)(req.query, supplier_const_1.relationField);
    const filters = (0, pick_1.default)(req.query, supplier_const_1.filterField);
    const paginationOptions = (0, pick_1.default)(req.query, paginationConst_1.paginationFields);
    const result = yield supplier_service_1.SupplierService.getSuppliers(filters, paginationOptions);
    (0, sendResponse_1.default)(res, {
        status_code: http_status_1.default.OK,
        success: true,
        message: "Suppliers retrieved successfully",
        data: result,
    });
}));
// Get Supplier by ID
const getSupplierById = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const result = yield supplier_service_1.SupplierService.getSupplierById(id);
    (0, sendResponse_1.default)(res, {
        status_code: http_status_1.default.OK,
        success: true,
        message: "Supplier retrieved successfully",
        data: result,
    });
}));
// Update Supplier
const updateSupplier = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    const updateData = req.body;
    const result = yield supplier_service_1.SupplierService.updateSupplier(id, updateData);
    (0, sendResponse_1.default)(res, {
        status_code: http_status_1.default.OK,
        success: true,
        message: "Supplier updated successfully",
        data: result,
    });
}));
// Delete Supplier
const deleteSupplier = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { id } = req.params;
    yield supplier_service_1.SupplierService.deleteSupplier(id);
    (0, sendResponse_1.default)(res, {
        status_code: http_status_1.default.OK,
        success: true,
        message: "Supplier deleted successfully",
        data: "",
    });
}));
exports.SupplierController = {
    createSupplier,
    getSuppliers,
    getSupplierById,
    updateSupplier,
    deleteSupplier,
};
