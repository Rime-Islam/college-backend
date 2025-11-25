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
exports.manufacturePurchaseService = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const ApiError_1 = __importDefault(require("../../../../errors/ApiError"));
const paginationHelper_1 = require("../../../../helpers/paginationHelper");
const http_status_1 = __importDefault(require("http-status"));
const manufacturePurchase_model_1 = require("./manufacturePurchase.model");
const supplier_model_1 = require("../../supplier/supplier.model");
const createPurchase = (data) => __awaiter(void 0, void 0, void 0, function* () {
    const session = yield mongoose_1.default.startSession();
    session.startTransaction();
    try {
        // Create purchase record
        const [purchase] = yield manufacturePurchase_model_1.ManufacturePurchase.create([data], { session });
        if (!purchase) {
            throw new ApiError_1.default(http_status_1.default.BAD_REQUEST, "Failed to create Purchase");
        }
        const total_cost = purchase.buying_price * purchase.manufacture_purchase_quantity;
        // 1. Read previous supplier balance
        const supplier = yield supplier_model_1.SupplierModel.findById(purchase.supplier_id).session(session);
        if (!supplier) {
            throw new ApiError_1.default(http_status_1.default.NOT_FOUND, "Supplier not found");
        }
        const previous_balance = supplier.account_balance || 0;
        const updated_balance = previous_balance + total_cost;
        const account_type = updated_balance < 0 ? "to_receive" : "to_pay";
        yield supplier_model_1.SupplierModel.findByIdAndUpdate(purchase.supplier_id, {
            $set: {
                account_balance: updated_balance,
                account_type,
            },
            $push: {
                sold_materials: purchase._id,
            },
        }, { session });
        // Commit transaction
        yield session.commitTransaction();
        session.endSession();
        return Object.assign(Object.assign({}, purchase.toObject()), { totalCost: total_cost });
    }
    catch (error) {
        yield session.abortTransaction();
        session.endSession();
        throw error;
    }
});
const getAllPurchases = (filters, paginationOptions) => __awaiter(void 0, void 0, void 0, function* () {
    const { search_term } = filters, filterData = __rest(filters, ["search_term"]);
    const searchFields = ["material_id", "supplier_id"];
    const andCondition = [];
    if (search_term) {
        andCondition.push({
            $or: searchFields.map((field) => ({
                [field]: { $regex: search_term, $options: "i" },
            })),
        });
    }
    // Filter conditions
    if (Object.keys(filterData).length) {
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
    const data = yield manufacturePurchase_model_1.ManufacturePurchase.find(whereCondition)
        .populate("material_id", { _id: 0 })
        .populate("supplier_id", {
        _id: 0,
        account_balance: 0,
        createdAt: 0,
        updatedAt: 0,
    })
        .sort(sortConditions)
        .skip(skip)
        .limit(limit);
    const total = yield manufacturePurchase_model_1.ManufacturePurchase.countDocuments(whereCondition);
    return {
        meta: { page, limit, total },
        data,
    };
});
const getSinglePurchase = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const Purchase = yield manufacturePurchase_model_1.ManufacturePurchase.findById(id);
    if (!Purchase) {
        throw new ApiError_1.default(http_status_1.default.NOT_FOUND, "Purchase not found");
    }
    return Purchase;
});
/* the update and delete purchase are not available yet   */
const updatePurchase = (id, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const updatedPurchase = yield manufacturePurchase_model_1.ManufacturePurchase.findByIdAndUpdate(id, { $set: payload }, {
        new: true,
        runValidators: true,
    });
    if (!updatedPurchase) {
        throw new ApiError_1.default(http_status_1.default.NOT_FOUND, "Purchase not found");
    }
    return updatedPurchase;
});
const deletePurchase = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const deletedPurchase = yield manufacturePurchase_model_1.ManufacturePurchase.findByIdAndDelete(id);
    if (!deletedPurchase) {
        throw new ApiError_1.default(http_status_1.default.NOT_FOUND, "Purchase not found");
    }
    return "";
});
exports.manufacturePurchaseService = {
    createPurchase,
    getAllPurchases,
    getSinglePurchase,
    updatePurchase,
    deletePurchase,
};
