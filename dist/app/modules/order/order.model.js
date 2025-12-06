"use strict";
var __createBinding =
  (this && this.__createBinding) ||
  (Object.create
    ? function (o, m, k, k2) {
        if (k2 === undefined) k2 = k;
        var desc = Object.getOwnPropertyDescriptor(m, k);
        if (
          !desc ||
          ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)
        ) {
          desc = {
            enumerable: true,
            get: function () {
              return m[k];
            },
          };
        }
        Object.defineProperty(o, k2, desc);
      }
    : function (o, m, k, k2) {
        if (k2 === undefined) k2 = k;
        o[k2] = m[k];
      });
var __setModuleDefault =
  (this && this.__setModuleDefault) ||
  (Object.create
    ? function (o, v) {
        Object.defineProperty(o, "default", { enumerable: true, value: v });
      }
    : function (o, v) {
        o["default"] = v;
      });
var __importStar =
  (this && this.__importStar) ||
  (function () {
    var ownKeys = function (o) {
      ownKeys =
        Object.getOwnPropertyNames ||
        function (o) {
          var ar = [];
          for (var k in o)
            if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
          return ar;
        };
      return ownKeys(o);
    };
    return function (mod) {
      if (mod && mod.__esModule) return mod;
      var result = {};
      if (mod != null)
        for (var k = ownKeys(mod), i = 0; i < k.length; i++)
          if (k[i] !== "default") __createBinding(result, mod, k[i]);
      __setModuleDefault(result, mod);
      return result;
    };
  })();
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderModel = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const OrderProductSchema = new mongoose_1.Schema(
  {
    product_name: {
      type: String,
      required: true,
    },
    product_price: {
      type: Number,
      required: true,
    },
    product_unit_name: {
      type: String,
      required: true,
    },
    product_quantity: {
      type: Number,
      required: true,
    },
    discount_percentage: {
      type: Number,
    },
    discount_amount: {
      type: Number,
    },
    vat_percentage: {
      type: Number,
    },
    total_price: {
      type: Number,
      required: true,
    },
  },
  { _id: false }
);
//! ----------------------------------------Main order schema-----------------------------------------
const OrderSchema = new mongoose_1.Schema(
  {
    order_id: {
      type: String,
      required: true,
      unique: true,
    },
    order_products: {
      type: [OrderProductSchema],
      required: true,
    },
    order_status: {
      type: String,
      enum: ["pending", "completed", "canceled"],
      default: "completed",
    },
    discount_percentage: { type: Number },
    discount_amount: { type: Number },
    vat_percentage: { type: Number },
    payment_status: {
      type: String,
      enum: ["paid", "unpaid", "partial"],
      default: "paid",
    },
    payment_method: {
      type: String,
      enum: ["cash", "card", "mobile_banking", "other"],
      default: "cash",
    },
    sub_total: {
      type: Number,
      required: true,
    },
    grand_total: {
      type: Number,
      required: true,
    },
    customer_name: {
      type: String,
      required: true,
    },
    customer_phone: {
      type: String,
      required: true,
    },
    customer_address: {
      type: String,
    },
    dealer_name: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);
exports.OrderModel =
  mongoose_1.default.models.Order ||
  mongoose_1.default.model("order", OrderSchema);
