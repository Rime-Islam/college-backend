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
exports.BranchService = void 0;
const ApiError_1 = __importDefault(require("../../../errors/ApiError"));
const paginationHelper_1 = require("../../../helpers/paginationHelper");
const branch_model_1 = require("./branch.model");
const http_status_1 = __importDefault(require("http-status"));
const createBranch = (data) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const existingBranch = yield branch_model_1.BranchModel.findOne({
      branch_name: data.branch_name,
    });
    if (existingBranch) {
      throw new ApiError_1.default(
        http_status_1.default.CONFLICT,
        "Branch with this phone number already exists"
      );
    }
    const existingByNumber = yield branch_model_1.BranchModel.findOne({
      branch_phone: data.branch_phone,
    });
    if (existingByNumber) {
      throw new ApiError_1.default(
        http_status_1.default.CONFLICT,
        "Branch with this phone number already exists"
      );
    }
    const branch = yield branch_model_1.BranchModel.create(data);
    if (!branch) {
      throw new ApiError_1.default(
        http_status_1.default.BAD_REQUEST,
        "Failed to create branch"
      );
    }
    return branch;
  });
const getAllBranches = (filters, paginationOptions) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const { searchTerm } = filters,
      filterData = __rest(filters, ["searchTerm"]);
    const searchFields = ["branch_name", "branch_phone"];
    const andCondition = [];
    // Search term condition
    if (searchTerm) {
      andCondition.push({
        $or: searchFields.map((field) => ({
          [field]: { $regex: searchTerm, $options: "i" },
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
    const whereCondition =
      andCondition.length > 0 ? { $and: andCondition } : {};
    const { page, limit, skip, sort_by, sort_order } =
      paginationHelper_1.paginationHelper.calculatePagination(
        paginationOptions
      );
    const sortConditions = {};
    if (sort_by && sort_order) {
      sortConditions[sort_by] = sort_order;
    }
    const data = yield branch_model_1.BranchModel.find(whereCondition, {
      __v: 0,
    })
      // .populate("manager", "name email phone")
      // .populate("staff", "name email phone position")
      .sort(Object.assign(Object.assign({}, sortConditions), { createdAt: -1 }))
      .skip(skip)
      .limit(limit);
    const total = yield branch_model_1.BranchModel.countDocuments(
      whereCondition
    );
    return {
      meta: { page, limit, total },
      data,
    };
  });
const getSingleBranch = (id) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const branch = yield branch_model_1.BranchModel.findById(id, { __v: 0 });
    // .populate("manager", "name email phone")
    // .populate("staff", "name email phone position");
    if (!branch) {
      throw new ApiError_1.default(
        http_status_1.default.NOT_FOUND,
        "Branch not found"
      );
    }
    return branch;
  });
const updateBranch = (id, payload) =>
  __awaiter(void 0, void 0, void 0, function* () {
    // If phone is being updated, check if it's already in use by another branch
    if (payload.branch_phone) {
      const existingBranch = yield branch_model_1.BranchModel.findOne({
        phone: payload.branch_phone,
        _id: { $ne: id },
      });
      if (existingBranch) {
        throw new ApiError_1.default(
          http_status_1.default.CONFLICT,
          "Branch with this phone number already exists"
        );
      }
    }
    const updatedBranch = yield branch_model_1.BranchModel.findByIdAndUpdate(
      id,
      { $set: payload },
      {
        new: true,
        runValidators: true,
      }
    );
    // .populate("manager", "name email phone")
    // .populate("staff", "name email phone position");
    if (!updatedBranch) {
      throw new ApiError_1.default(
        http_status_1.default.NOT_FOUND,
        "Branch not found"
      );
    }
    return updatedBranch;
  });
const deleteBranch = (id) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const deletedBranch = yield branch_model_1.BranchModel.findByIdAndDelete(
      id
    );
    if (!deletedBranch) {
      throw new ApiError_1.default(
        http_status_1.default.NOT_FOUND,
        "Branch not found"
      );
    }
    return deletedBranch;
  });
exports.BranchService = {
  createBranch,
  getAllBranches,
  getSingleBranch,
  updateBranch,
  deleteBranch,
};
