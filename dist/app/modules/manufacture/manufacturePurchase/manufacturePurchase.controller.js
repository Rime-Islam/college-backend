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
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, "__esModule", { value: true });
exports.manufacturePurchaseController = void 0;
const catchAsync_1 = __importDefault(require("../../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(
  require("../../../../shared/sendResponse")
);
const http_status_1 = __importDefault(require("http-status"));
const manufacturePurchase_service_1 = require("./manufacturePurchase.service");
const paginationConst_1 = require("../../../../constants/paginationConst");
const pick_1 = __importDefault(require("../../../../shared/pick"));
const createPurchase = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    // if()
    const materialData = req.body;
    yield manufacturePurchase_service_1.manufacturePurchaseService.createPurchase(
      materialData
    );
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.CREATED,
      success: true,
      message: "Purchase created successfully",
      data: "",
    });
  })
);
// Get All Purchases
const getAllPurchases = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const filters = (0, pick_1.default)(req.query, [
      "material_id",
      "supplier_id",
      "searchTerm",
    ]);
    const paginationOptions = (0, pick_1.default)(
      req.query,
      paginationConst_1.paginationFields
    );
    const result =
      yield manufacturePurchase_service_1.manufacturePurchaseService.getAllPurchases(
        filters,
        paginationOptions
      );
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.OK,
      success: true,
      message: "Purchases fetched successfully",
      meta: result.meta,
      data: result.data,
    });
  })
);
// Get Single Purchase
const getSinglePurchase = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const result =
      yield manufacturePurchase_service_1.manufacturePurchaseService.getSinglePurchase(
        req.params.id
      );
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.OK,
      success: true,
      message: "Purchase fetched successfully",
      data: result,
    });
  })
);
// Update Purchase
const updatePurchase = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    yield manufacturePurchase_service_1.manufacturePurchaseService.updatePurchase(
      req.params.id,
      req.body
    );
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.OK,
      success: true,
      message: "Purchase updated successfully",
      data: "",
    });
  })
);
// Delete Purchase
const deletePurchase = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    yield manufacturePurchase_service_1.manufacturePurchaseService.deletePurchase(
      req.params.id
    );
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.OK,
      success: true,
      message: "Purchase deleted successfully",
      data: "",
    });
  })
);
exports.manufacturePurchaseController = {
  createPurchase,
  getAllPurchases,
  getSinglePurchase,
  updatePurchase,
  deletePurchase,
};
