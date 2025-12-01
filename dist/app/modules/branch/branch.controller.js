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
exports.BranchController = void 0;
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const pick_1 = __importDefault(require("../../../shared/pick"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const http_status_1 = __importDefault(require("http-status"));
const paginationConst_1 = require("../../../constants/paginationConst");
const branch_service_1 = require("./branch.service");
const createBranch = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const result = yield branch_service_1.BranchService.createBranch(req.body);
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.CREATED,
      success: true,
      message: "Branch created successfully",
      data: result,
    });
  })
);
// Get All Branches
const getAllBranches = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const filters = (0, pick_1.default)(req.query, [
      "branch_name",
      "branch_phone",
      "searchTerm",
    ]);
    const paginationOptions = (0, pick_1.default)(
      req.query,
      paginationConst_1.paginationFields
    );
    const result = yield branch_service_1.BranchService.getAllBranches(
      filters,
      paginationOptions
    );
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.OK,
      success: true,
      message: "Branches fetched successfully",
      meta: result.meta,
      data: result.data,
    });
  })
);
// Get Single Branch
const getSingleBranch = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const result = yield branch_service_1.BranchService.getSingleBranch(
      req.params.id
    );
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.OK,
      success: true,
      message: "Branch fetched successfully",
      data: result,
    });
  })
);
// Update Branch
const updateBranch = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const result = yield branch_service_1.BranchService.updateBranch(
      req.params.id,
      req.body
    );
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.OK,
      success: true,
      message: "Branch updated successfully",
      data: result,
    });
  })
);
// Delete Branch
const deleteBranch = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    yield branch_service_1.BranchService.deleteBranch(req.params.id);
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.OK,
      success: true,
      message: "Branch deleted successfully",
      data: "",
    });
  })
);
exports.BranchController = {
  createBranch,
  getAllBranches,
  getSingleBranch,
  updateBranch,
  deleteBranch,
};
