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
const DAMAGE_TITLE = "Damage goods";
const ApiError_1 = __importDefault(require("../../../../errors/ApiError"));
const stock_model_1 = require("../../stock/stock.model");
const manufacturePurchase_model_1 = require("../../manufacture/manufacturePurchase/manufacturePurchase.model");
const handleStockDamage = (payload, damageQty, session) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const stock = yield stock_model_1.Stock.findById(payload.expense_item_id)
      .populate("product_id")
      .session(session);
    if (!stock) throw new ApiError_1.default(404, "Stock not found");
    if (stock.stock_manage_status !== "active")
      throw new ApiError_1.default(400, "Stock inactive — damage not allowed");
    const product = stock.product_id;
    if (!product) throw new ApiError_1.default(404, "Product not found");
    payload.expense_item_name = product.product_name;
    const availableQty = Number(stock.quantity || 0);
    if (availableQty < damageQty)
      throw new ApiError_1.default(400, "Not enough stock for damage");
    const updatedQty = availableQty - damageQty;
    if (updatedQty <= 0) {
      yield stock_model_1.Stock.findByIdAndDelete(stock._id).session(session);
      return;
    }
    stock.quantity = updatedQty;
    yield stock.save({ session });
    return {
      quantity: damageQty,
      cost: damageQty * stock.product_manufacture_cost,
    };
  });
const handleMaterialDamage = (payload, damageQty, session) =>
  __awaiter(void 0, void 0, void 0, function* () {
    var _a, _b;
    const material =
      yield manufacturePurchase_model_1.ManufacturePurchase.findById(
        payload.expense_item_id
      )
        .populate("material_id")
        .session(session);
    if (!material)
      throw new ApiError_1.default(404, "Manufacture Material not found");
    if (!material.material_id)
      throw new ApiError_1.default(404, "Material not found");
    payload.expense_item_name =
      (_a = material.material_id) === null || _a === void 0
        ? void 0
        : _a.material_name;
    const qty = Number(
      (_b = material.purchase_quantity) !== null && _b !== void 0 ? _b : 0
    );
    if (qty < damageQty)
      throw new ApiError_1.default(400, "Material quantity not sufficient");
    const newQty = qty - damageQty;
    if (newQty <= 0) {
      yield manufacturePurchase_model_1.ManufacturePurchase.findByIdAndDelete(
        material._id
      ).session(session);
      return;
    }
    material.purchase_quantity = newQty;
    yield material.save({ session });
    return {
      quantity: damageQty,
      cost: damageQty * material.buying_price,
    };
  });
const validateDamageQty = (qty) => {
  const parsed = Number(qty || 0);
  if (!parsed || parsed <= 0)
    throw new ApiError_1.default(
      400,
      "damage_goods_quantity must be a positive number"
    );
  return parsed;
};
const ExpenseUtils = {
  handleMaterialDamage,
  handleStockDamage,
  validateDamageQty,
  DAMAGE_TITLE,
};
exports.default = ExpenseUtils;
