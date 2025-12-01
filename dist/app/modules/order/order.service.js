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
exports.OrderService = void 0;
const http_status_1 = __importDefault(require("http-status"));
const ApiError_1 = __importDefault(require("../../../errors/ApiError"));
const paginationHelper_1 = require("../../../helpers/paginationHelper");
const order_model_1 = require("./order.model");
const createOrder = (data) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const orderIdExists = yield order_model_1.OrderModel.findOne({
      order_id: data.order_id,
    });
    if (orderIdExists) {
      throw new ApiError_1.default(
        http_status_1.default.CONFLICT,
        "Order ID already exists. Please try again."
      );
    }
    const order = yield order_model_1.OrderModel.create(data);
    if (!order) {
      throw new ApiError_1.default(
        http_status_1.default.BAD_REQUEST,
        "Failed to create order"
      );
    }
    return;
  });
const getAllOrders = (filters, paginationOptions) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const { searchTerm } = filters,
      filterData = __rest(filters, ["searchTerm"]);
    const searchFields = [
      "customer_name",
      "customer_phone",
      "customer_address",
    ];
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
    const data = yield order_model_1.OrderModel.find(whereCondition)
      .sort(Object.assign(Object.assign({}, sortConditions), { createdAt: -1 }))
      .skip(skip)
      .limit(limit);
    const total = yield order_model_1.OrderModel.countDocuments(whereCondition);
    return {
      meta: { page, limit, total },
      data,
    };
  });
const getSingleOrder = (id) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const order = yield order_model_1.OrderModel.findById(id);
    if (!order) {
      throw new ApiError_1.default(
        http_status_1.default.NOT_FOUND,
        "Order not found"
      );
    }
    return order;
  });
const updateOrder = (id, payload) =>
  __awaiter(void 0, void 0, void 0, function* () {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const updateOperations = { $set: {} };
    Object.keys(payload).forEach((key) => {
      if (payload[key] !== undefined) {
        updateOperations.$set[key] = payload[key];
      }
    });
    if (
      payload.discount_type === "percentage" &&
      payload.discount_percentage !== undefined
    ) {
      updateOperations.$unset = { discount_amount: "" };
    } else if (
      payload.discount_type === "amount" &&
      payload.discount_amount !== undefined
    ) {
      updateOperations.$unset = { discount_percentage: "" };
    }
    const updatedOrder = yield order_model_1.OrderModel.findByIdAndUpdate(
      id,
      updateOperations,
      {
        new: true,
        runValidators: true,
      }
    );
    if (!updatedOrder) {
      throw new ApiError_1.default(
        http_status_1.default.NOT_FOUND,
        "Order not found"
      );
    }
    return;
  });
const deleteOrder = (id) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const deletedOrder = yield order_model_1.OrderModel.findByIdAndDelete(id);
    if (!deletedOrder) {
      throw new ApiError_1.default(
        http_status_1.default.NOT_FOUND,
        "Order not found"
      );
    }
    return deletedOrder;
  });
exports.OrderService = {
  createOrder,
  getAllOrders,
  getSingleOrder,
  updateOrder,
  deleteOrder,
};
