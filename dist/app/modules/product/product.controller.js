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
exports.ProductController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const product_service_1 = require("./product.service");
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const pick_1 = __importDefault(require("../../../shared/pick"));
const paginationConst_1 = require("../../../constants/paginationConst");
// import { FileUploadHelper } from "../../../../helpers/fileUploadHelpers";
// import { IProduct } from "./product.interface";
// import ApiError from "../../../../errors/ApiError";
const createProduct = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const data = req.body;
    // let productFile;
    // let productFile_key;
    // if (req.files && "attachment" in req.files) {
    //   const productImage = req.files["attachment"][0];
    //   const uploadResult = await FileUploadHelper.uploadToSpaces(productImage);
    //   productFile = uploadResult?.Location;
    //   productFile_key = uploadResult?.Key;
    // }
    // let parsedData: IProduct;
    // try {
    //   parsedData = JSON.parse(req.body.productData);
    //   // eslint-disable-next-line @typescript-eslint/no-unused-vars
    // } catch (error) {
    //   throw new ApiError(
    //     httpStatus.BAD_REQUEST,
    //     "Invalid JSON in 'productData' field"
    //   );
    // }
    yield product_service_1.ProductService.createProduct(
      data
      // parsedData,
      // productFile,
      // productFile_key
    );
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.OK,
      success: true,
      message: "Product created successfully",
      data: "",
    });
  })
);
const getAllProducts = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const filters = (0, pick_1.default)(req.query, [
      "product_name",
      "product_unit_name",
      "searchTerm",
    ]);
    const paginationOptions = (0, pick_1.default)(
      req.query,
      paginationConst_1.paginationFields
    );
    const result = yield product_service_1.ProductService.getAllProducts(
      filters,
      paginationOptions
    );
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.OK,
      success: true,
      message: "Products fetched successfully",
      meta: result.meta,
      data: result.data,
    });
  })
);
const getSingleProduct = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const result = yield product_service_1.ProductService.getSingleProduct(
      req.params.id
    );
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.OK,
      success: true,
      message: "Product fetched successfully",
      data: result,
    });
  })
);
const updateProduct = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const { id } = req.params;
    const data = req.body;
    const userId =
      (_a = req === null || req === void 0 ? void 0 : req.user) === null ||
      _a === void 0
        ? void 0
        : _a._id;
    // let productFile;
    // let productFile_key;
    // if (req.files && "attachment" in req.files) {
    //   const productImage = req.files["attachment"][0];
    //   const uploadResult = await FileUploadHelper.uploadToSpaces(productImage);
    //   productFile = uploadResult?.Location;
    //   productFile_key = uploadResult?.Key;
    // }
    // let parsedData: IProduct;
    // try {
    //   parsedData = JSON.parse(req.body.productData);
    //   // eslint-disable-next-line @typescript-eslint/no-unused-vars
    // } catch (error) {
    //   throw new ApiError(
    //     httpStatus.BAD_REQUEST,
    //     "Invalid JSON in 'productData' field"
    //   );
    // }
    yield product_service_1.ProductService.SellingProduct(
      id,
      data,
      userId
      // parsedData,
      // productFile,
      // productFile_key
    );
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.OK,
      success: true,
      message: "Product updated successfully",
      data: "",
    });
  })
);
const deleteProduct = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    yield product_service_1.ProductService.deleteProduct(req.params.id);
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.OK,
      success: true,
      message: "Product deleted successfully",
      data: "",
    });
  })
);
exports.ProductController = {
  createProduct,
  getAllProducts,
  getSingleProduct,
  updateProduct,
  deleteProduct,
};
