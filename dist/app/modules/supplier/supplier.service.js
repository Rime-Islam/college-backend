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
exports.SupplierService = void 0;
const ApiError_1 = __importDefault(require("../../../errors/ApiError"));
const paginationHelper_1 = require("../../../helpers/paginationHelper");
const supplier_model_1 = require("./supplier.model");
const http_status_1 = __importDefault(require("http-status"));
const supplier_const_1 = require("./supplier.const");
const getSuppliers = (filters, paginationOptions) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const { searchTerm } = filters,
      filterData = __rest(filters, ["searchTerm"]);
    const andConditions = [];
    // Search condition
    if (searchTerm) {
      andConditions.push({
        $or: supplier_const_1.searchableFields.map((field) => ({
          [field]: { $regex: searchTerm, $options: "i" },
        })),
      });
    }
    // Exact match filters
    if (Object.keys(filterData).length > 0) {
      Object.entries(filterData).forEach(([field, value]) => {
        andConditions.push({ [field]: value });
      });
    }
    const whereCondition =
      andConditions.length > 0 ? { $and: andConditions } : {};
    const { page, limit, skip, sort_by, sort_order } =
      paginationHelper_1.paginationHelper.calculatePagination(
        paginationOptions
      );
    const sortConditions = {};
    if (sort_by && sort_order) {
      sortConditions[sort_by] = sort_order;
    }
    const data = yield supplier_model_1.SupplierModel.find(whereCondition, {
      account_balance: 0,
      __v: 0,
      updatedAt: 0,
    })
      .populate("branch_id", {
        _id: 1,
        branch_name: 1,
        branch_phone: 1,
      })
      .sort(sortConditions)
      .skip(skip)
      .limit(limit);
    const total = yield supplier_model_1.SupplierModel.countDocuments(
      whereCondition
    );
    return {
      meta: { page, limit, total },
      data,
    };
  });
const getSupplierById = (id) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const supplier = yield supplier_model_1.SupplierModel.findById(id, {
      account_balance: 0,
      __v: 0,
      updatedAt: 0,
    }).populate("branch_id", {
      _id: 1,
      branch_name: 1,
      branch_phone: 1,
    });
    if (!supplier) {
      throw new ApiError_1.default(
        http_status_1.default.NOT_FOUND,
        "Supplier not found"
      );
    }
    return supplier;
  });
const updateSupplier = (id, updateData) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const updatedSupplier =
      yield supplier_model_1.SupplierModel.findByIdAndUpdate(id, updateData);
    if (!updatedSupplier) {
      throw new ApiError_1.default(
        http_status_1.default.NOT_FOUND,
        "Supplier not found"
      );
    }
    return updatedSupplier;
  });
const deleteSupplier = (id) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const deletedSupplier =
      yield supplier_model_1.SupplierModel.findByIdAndDelete(id);
    if (!deletedSupplier) {
      throw new ApiError_1.default(
        http_status_1.default.NOT_FOUND,
        "Supplier not found"
      );
    }
    return deletedSupplier;
  });
// Create a new supplier
const createSupplier = (supplierInput) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const newSupplier = yield supplier_model_1.SupplierModel.create(
      supplierInput
    );
    if (!newSupplier) {
      throw new ApiError_1.default(
        http_status_1.default.BAD_REQUEST,
        "Failed to create supplier"
      );
    }
    return newSupplier;
  });
exports.SupplierService = {
  getSuppliers,
  createSupplier,
  getSupplierById,
  updateSupplier,
  deleteSupplier,
};
