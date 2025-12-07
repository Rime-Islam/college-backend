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
exports.MaterialService = void 0;
const ApiError_1 = __importDefault(require("../../../../errors/ApiError"));
const paginationHelper_1 = require("../../../../helpers/paginationHelper");
const Material_model_1 = require("./Material.model");
const http_status_1 = __importDefault(require("http-status"));
const createMaterial = (data) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const exist = yield Material_model_1.Material.findOne({
      material_name: data.material_name,
    });
    if (exist) {
      throw new ApiError_1.default(
        http_status_1.default.CONFLICT,
        "Material Already exist"
      );
    }
    const Material = yield Material_model_1.Material.create(data);
    if (!Material) {
      throw new ApiError_1.default(
        http_status_1.default.BAD_REQUEST,
        "Failed to create Material"
      );
    }
    return;
  });
const getAllMaterials = (filters, paginationOptions) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const { searchTerm } = filters,
      filterData = __rest(filters, ["searchTerm"]);
    const searchFields = ["material_name  ", "material_unit_name"];
    const andCondition = [];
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
    const data = yield Material_model_1.Material.find(whereCondition)
      .sort(Object.assign(Object.assign({}, sortConditions), { createdAt: -1 }))
      .skip(skip)
      .limit(limit);
    const total = yield Material_model_1.Material.countDocuments(
      whereCondition
    );
    return {
      meta: { page, limit, total },
      data,
    };
  });
const getSingleMaterial = (id) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const Material = yield Material_model_1.Material.findById(id);
    if (!Material) {
      throw new ApiError_1.default(
        http_status_1.default.NOT_FOUND,
        "Material not found"
      );
    }
    return Material;
  });
const updateMaterial = (id, payload) =>
  __awaiter(void 0, void 0, void 0, function* () {
    if (payload.material_name) {
      const exist = yield Material_model_1.Material.findOne({
        material_name: payload.material_name,
        _id: { $ne: id },
      });
      if (exist) {
        throw new ApiError_1.default(
          http_status_1.default.CONFLICT,
          "Material with this name already exists"
        );
      }
    }
    const updatedMaterial = yield Material_model_1.Material.findByIdAndUpdate(
      id,
      { $set: payload },
      { new: true, runValidators: true }
    );
    if (!updatedMaterial) {
      throw new ApiError_1.default(
        http_status_1.default.NOT_FOUND,
        "Material not found"
      );
    }
    return updatedMaterial;
  });
const deleteMaterial = (id) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const deletedMaterial = yield Material_model_1.Material.findByIdAndDelete(
      id
    );
    if (!deletedMaterial) {
      throw new ApiError_1.default(
        http_status_1.default.NOT_FOUND,
        "Material not found"
      );
    }
    return;
  });
exports.MaterialService = {
  createMaterial,
  getAllMaterials,
  getSingleMaterial,
  updateMaterial,
  deleteMaterial,
};
