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
exports.OrderController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const order_service_1 = require("./order.service");
const catchAsync_1 = __importDefault(require("../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../shared/sendResponse"));
const pick_1 = __importDefault(require("../../../shared/pick"));
const paginationConst_1 = require("../../../constants/paginationConst");
// Create Order
const createOrder = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    yield order_service_1.OrderService.createOrder(req.body);
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.CREATED,
      success: true,
      message: "Order created successfully",
      data: "",
    });
  })
);
// Get All Orders
const getAllOrders = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const filters = (0, pick_1.default)(req.query, [
      "customer_name",
      "customer_phone",
      "customer_address",
      "searchTerm",
    ]);
    const paginationOptions = (0, pick_1.default)(
      req.query,
      paginationConst_1.paginationFields
    );
    const result = yield order_service_1.OrderService.getAllOrders(
      filters,
      paginationOptions
    );
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.OK,
      success: true,
      message: "Orders fetched successfully",
      meta: result.meta,
      data: result.data,
    });
  })
);
// Get Single Order
const getSingleOrder = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const result = yield order_service_1.OrderService.getSingleOrder(
      req.params.id
    );
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.OK,
      success: true,
      message: "Order fetched successfully",
      data: result,
    });
  })
);
// Update Order
const updateOrder = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    yield order_service_1.OrderService.updateOrder(req.params.id, req.body);
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.OK,
      success: true,
      message: "Order updated successfully",
      data: "",
    });
  })
);
// Delete Order
const deleteOrder = (0, catchAsync_1.default)((req, res) =>
  __awaiter(void 0, void 0, void 0, function* () {
    yield order_service_1.OrderService.deleteOrder(req.params.id);
    (0, sendResponse_1.default)(res, {
      status_code: http_status_1.default.OK,
      success: true,
      message: "Order deleted successfully",
      data: "",
    });
  })
);
exports.OrderController = {
  createOrder,
  getAllOrders,
  getSingleOrder,
  updateOrder,
  deleteOrder,
};
