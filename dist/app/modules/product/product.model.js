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
exports.Product = void 0;
const mongoose_1 = __importStar(require("mongoose"));
// Image Schema
const ImageSchema = new mongoose_1.Schema(
  {
    location: { type: String },
    key: { type: String },
  },
  { _id: false }
);
// Manufacture Schema
const ManufactureSchema = new mongoose_1.Schema(
  {
    manufacture_cost: { type: Number, required: true },
    purchase: {
      type: mongoose_1.Schema.Types.ObjectId,
      ref: "purchase",
      default: null,
    },
    manufacture_quantity: { type: Number, default: 0 },
  },
  { _id: false }
);
// Product Schema
const ProductSchema = new mongoose_1.Schema(
  {
    product_name: { type: String, required: true },
    product_image: ImageSchema,
    product_unit_name: { type: String, required: true },
    product_price: { type: Number },
    product_quantity: { type: Number },
    discount_percentage: { type: Number },
    discount_amount: { type: Number },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },
    product_buying_price: {
      type: Number,
      required: true,
      default: 0,
    },
    manufacture: {
      manufacture_products: [ManufactureSchema],
    },
  },
  { timestamps: true }
);
exports.Product =
  mongoose_1.default.models.Product ||
  mongoose_1.default.model("product", ProductSchema);
