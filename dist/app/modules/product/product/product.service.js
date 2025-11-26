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
exports.ProductService = void 0;
const mongoose_1 = __importDefault(require("mongoose"));
const http_status_1 = __importDefault(require("http-status"));
const product_model_1 = require("./product.model");
const ApiError_1 = __importDefault(require("../../../../errors/ApiError"));
const paginationHelper_1 = require("../../../../helpers/paginationHelper");
const stock_model_1 = require("../../stock/stock.model");
const manufacturePurchase_model_1 = require("../../manufacture/manufacturePurchase/manufacturePurchase.model");
const createProduct = (parsedData
// productFile: string | undefined,
// productFile_key: string | undefined
) => __awaiter(void 0, void 0, void 0, function* () {
    // try {
    //   if (parsedData) {
    //     parsedData.product_image = {
    //       location: productFile,
    //       key: productFile_key,
    //     };
    const product = yield product_model_1.Product.create(Object.assign({}, parsedData));
    if (!product) {
        throw new ApiError_1.default(http_status_1.default.BAD_REQUEST, "Failed to create product");
    }
    return product;
    // }
    // } catch (error) {
    //   console.error("Error creating product:", error);
    //   throw new ApiError(httpStatus.BAD_REQUEST, "Error creating product");
    // }
});
const getAllProducts = (filters, paginationOptions) => __awaiter(void 0, void 0, void 0, function* () {
    const { search_term } = filters, filterData = __rest(filters, ["search_term"]);
    const searchFields = ["product_name", "unit_name"];
    const andCondition = [];
    if (search_term) {
        andCondition.push({
            $or: searchFields.map((field) => ({
                [field]: { $regex: search_term, $options: "i" },
            })),
        });
    }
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
    const data = yield product_model_1.Product.find(whereCondition)
        .sort(Object.assign(Object.assign({}, sortConditions), { createdAt: -1 }))
        .skip(skip)
        .limit(limit);
    const total = yield product_model_1.Product.countDocuments(whereCondition);
    return {
        meta: { page, limit, total },
        data,
    };
});
const getSingleProduct = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const product = yield product_model_1.Product.findById(id);
    if (!product) {
        throw new ApiError_1.default(http_status_1.default.NOT_FOUND, "Product not found");
    }
    return product;
});
const updateProduct = (id, parsedData, userId) => __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b, _c, _d, _e, _f, _g;
    const session = yield mongoose_1.default.startSession();
    session.startTransaction();
    try {
        console.log(userId);
        const existingProduct = yield product_model_1.Product.findById(id).session(session);
        if (!existingProduct) {
            throw new ApiError_1.default(http_status_1.default.NOT_FOUND, "Product not found");
        }
        let totalManufactureCost = 0;
        if ((_b = (_a = parsedData.manufacture) === null || _a === void 0 ? void 0 : _a.manufacture_products) === null || _b === void 0 ? void 0 : _b.length) {
            // Calculate total manufacture cost
            parsedData.manufacture.manufacture_products.forEach((item) => {
                const cost = Number(item.manufacture_cost) * Number(item.manufacture_quantity);
                totalManufactureCost += cost;
            });
            // Set total_manufacture_cost at product level (not inside manufacture object)
            parsedData.total_manufacture_cost = totalManufactureCost;
            // Update manufacture purchase quantities
            for (const item of parsedData.manufacture.manufacture_products) {
                if (item.manufacture_purchase && item.manufacture_quantity) {
                    const manufacturePurchase = yield manufacturePurchase_model_1.ManufacturePurchase.findById(item.manufacture_purchase).session(session);
                    if (!manufacturePurchase) {
                        throw new ApiError_1.default(http_status_1.default.NOT_FOUND, `Manufacture purchase ${item.manufacture_purchase} not found`);
                    }
                    const newQuantity = manufacturePurchase.manufacture_purchase_quantity -
                        Number(item.manufacture_quantity);
                    if (newQuantity < 0) {
                        throw new ApiError_1.default(http_status_1.default.BAD_REQUEST, `Insufficient quantity in manufacture purchase ${item.manufacture_purchase}. Available: ${manufacturePurchase.manufacture_purchase_quantity}, Required: ${item.manufacture_quantity}`);
                    }
                    yield manufacturePurchase_model_1.ManufacturePurchase.findByIdAndUpdate(item.manufacture_purchase, {
                        $set: { manufacture_purchase_quantity: newQuantity },
                    }, { session });
                }
            }
        }
        const updatedProduct = yield product_model_1.Product.findByIdAndUpdate(id, { $set: parsedData }, { new: true, runValidators: true, session });
        if (!updatedProduct) {
            throw new ApiError_1.default(http_status_1.default.NOT_FOUND, "Product update failed");
        }
        // Create stock entry with all required fields
        yield stock_model_1.Stock.create([
            {
                product_id: updatedProduct._id,
                product_manufacture_cost: totalManufactureCost,
                selling_price: (_c = parsedData.selling_price) !== null && _c !== void 0 ? _c : updatedProduct.selling_price,
                quantity: (_e = (_d = parsedData.product_quantity) !== null && _d !== void 0 ? _d : updatedProduct.product_quantity) !== null && _e !== void 0 ? _e : 0,
                stock_manage_status: (_g = (_f = parsedData.status) !== null && _f !== void 0 ? _f : updatedProduct.status) !== null && _g !== void 0 ? _g : "active",
                created_by: userId,
            },
        ], { session });
        yield session.commitTransaction();
        session.endSession();
        return updatedProduct;
    }
    catch (error) {
        yield session.abortTransaction();
        session.endSession();
        console.error("Error updating product:", error);
        throw new ApiError_1.default(http_status_1.default.BAD_REQUEST, "Error updating product");
    }
});
const deleteProduct = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const session = yield mongoose_1.default.startSession();
    try {
        session.startTransaction();
        const deletedProduct = yield product_model_1.Product.findByIdAndDelete(id, { session });
        if (!deletedProduct) {
            throw new ApiError_1.default(404, "Product not found");
        }
        yield stock_model_1.Stock.deleteMany({ product_id: id }, { session });
        yield session.commitTransaction();
        session.endSession();
        return "Product and related stock deleted successfully";
    }
    catch (error) {
        yield session.abortTransaction();
        session.endSession();
        console.error(error);
        throw new ApiError_1.default(400, "Error deleting product");
    }
});
exports.ProductService = {
    createProduct,
    getAllProducts,
    getSingleProduct,
    updateProduct,
    deleteProduct,
};
