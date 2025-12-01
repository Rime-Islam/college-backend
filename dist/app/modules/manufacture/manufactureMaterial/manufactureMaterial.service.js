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
exports.manufactureMaterialService = void 0;
const ApiError_1 = __importDefault(require("../../../../errors/ApiError"));
const paginationHelper_1 = require("../../../../helpers/paginationHelper");
const manufactureMaterial_model_1 = require("./manufactureMaterial.model");
const http_status_1 = __importDefault(require("http-status"));
const createMaterial = (data) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const exist = yield manufactureMaterial_model_1.ManufactureMaterial.findOne(
      {
        manufacture_material_name: data.manufacture_material_name,
      }
    );
    if (exist) {
      throw new ApiError_1.default(
        http_status_1.default.CONFLICT,
        "Material Already exist"
      );
    }
    const Material =
      yield manufactureMaterial_model_1.ManufactureMaterial.create(data);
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
    const searchFields = [
      "manufacture_material_name",
      "manufacture_material_unit",
    ];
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
    const data = yield manufactureMaterial_model_1.ManufactureMaterial.find(
      whereCondition
    )
      .sort(Object.assign(Object.assign({}, sortConditions), { createdAt: -1 }))
      .skip(skip)
      .limit(limit);
    const total =
      yield manufactureMaterial_model_1.ManufactureMaterial.countDocuments(
        whereCondition
      );
    return {
      meta: { page, limit, total },
      data,
    };
  });
const getSingleMaterial = (id) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const Material =
      yield manufactureMaterial_model_1.ManufactureMaterial.findById(id);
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
    if (payload.manufacture_material_name) {
      const exist =
        yield manufactureMaterial_model_1.ManufactureMaterial.findOne({
          manufacture_material_name: payload.manufacture_material_name,
          _id: { $ne: id },
        });
      if (exist) {
        throw new ApiError_1.default(
          http_status_1.default.CONFLICT,
          "Material with this name already exists"
        );
      }
    }
    const updatedMaterial =
      yield manufactureMaterial_model_1.ManufactureMaterial.findByIdAndUpdate(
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
    const deletedMaterial =
      yield manufactureMaterial_model_1.ManufactureMaterial.findByIdAndDelete(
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
exports.manufactureMaterialService = {
  createMaterial,
  getAllMaterials,
  getSingleMaterial,
  updateMaterial,
  deleteMaterial,
};
