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
exports.manufacturePurchaseService = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const ApiError_1 = __importDefault(require("../../../../errors/ApiError"));
const paginationHelper_1 = require("../../../../helpers/paginationHelper");
const http_status_1 = __importDefault(require("http-status"));
const manufacturePurchase_model_1 = require("./manufacturePurchase.model");
const supplier_model_1 = require("../../supplier/supplier.model");
const ledger_service_1 = require("../../ledger/ledger.service");
const manufactureMaterial_model_1 = require("../manufactureMaterial/manufactureMaterial.model");
const cashBalance_service_1 = require("../../wallet/cashBalance/cashBalance.service");
const createPurchase = (data) =>
  __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    const session = yield mongoose_1.default.startSession();
    session.startTransaction();
    try {
      const [purchase] =
        yield manufacturePurchase_model_1.ManufacturePurchase.create([data], {
          session,
        });
      if (!purchase)
        throw new ApiError_1.default(400, "Failed to create Purchase");
      const qty = purchase.manufacture_purchase_quantity;
      const total_cost = purchase.buying_price * qty;
      const material =
        yield manufactureMaterial_model_1.ManufactureMaterial.findById(
          purchase.material_id
        ).session(session);
      if (!material) throw new ApiError_1.default(400, "Material Not Found");
      const supplier = yield supplier_model_1.SupplierModel.findById(
        purchase.supplier_id
      ).session(session);
      if (!supplier) throw new ApiError_1.default(404, "Supplier not found");
      const updated_balance =
        ((_a = supplier.account_balance) !== null && _a !== void 0 ? _a : 0) +
        total_cost;
      const account_type = updated_balance > 0 ? "to_pay" : "to_receive";
      yield supplier_model_1.SupplierModel.findByIdAndUpdate(
        purchase.supplier_id,
        {
          $set: { account_balance: updated_balance, account_type },
          $push: { sold_materials: purchase._id },
        },
        { session }
      );
      let paymentResult = null;
      if (data.payment_by && data.balance_type) {
        paymentResult = yield (0, cashBalance_service_1.makePayment)(
          {
            wallet_type: data.payment_by,
            balance_type: data.balance_type,
            bank_id: data.bank_id,
            amount: total_cost,
          },
          session
        );
      }
      const notes = [
        `Purchase: ${material.manufacture_material_name}`,
        `Qty: ${qty} × ${purchase.buying_price} = ${total_cost}`,
        `Supplier: ${supplier.supplier_name}`,
        `Payment: ${data.payment_by || "N/A"} - ${data.balance_type || "N/A"}`,
      ];
      if (data.note) notes.push(`Note: ${data.note}`);
      if (paymentResult) {
        notes.push(`Wallet: ${paymentResult.account_name}`);
        notes.push(
          `Balance: ${paymentResult.previous_balance} → ${paymentResult.new_balance}`
        );
      }
      yield (0, ledger_service_1.publishLedger)(
        {
          ledger_category: "manufacture_purchase",
          ledger_title: "Material Purchase",
          ledger_debit_amount: total_cost,
          ledger_item_name: material.manufacture_material_name,
          payment_by: data.payment_by || "pending",
          created_by: new mongoose_1.Types.ObjectId("69259a48fc44c735366db382"),
          ledger_notes: notes.join("\n"),
        },
        session
      );
      yield session.commitTransaction();
      session.endSession();
      return;
    } catch (err) {
      yield session.abortTransaction();
      session.endSession();
      throw err;
    }
  });
const getAllPurchases = (filters, paginationOptions) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const { searchTerm } = filters,
      filterData = __rest(filters, ["searchTerm"]);
    const searchFields = ["material_id", "supplier_id"];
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
    const data = yield manufacturePurchase_model_1.ManufacturePurchase.find(
      whereCondition
    )
      .populate("material_id", { _id: 0, __v: 0 })
      .populate("supplier_id", {
        _id: 0,
        account_balance: 0,
        createdAt: 0,
        updatedAt: 0,
        __v: 0,
      })
      .sort(Object.assign(Object.assign({}, sortConditions), { createdAt: -1 }))
      .skip(skip)
      .limit(limit);
    const total =
      yield manufacturePurchase_model_1.ManufacturePurchase.countDocuments(
        whereCondition
      );
    return {
      meta: { page, limit, total },
      data,
    };
  });
const getSinglePurchase = (id) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const Purchase =
      yield manufacturePurchase_model_1.ManufacturePurchase.findById(id);
    if (!Purchase) {
      throw new ApiError_1.default(
        http_status_1.default.NOT_FOUND,
        "Purchase not found"
      );
    }
    return Purchase;
  });
/* the update and delete purchase are not available yet   */
const updatePurchase = (id, payload) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const updatedPurchase =
      yield manufacturePurchase_model_1.ManufacturePurchase.findByIdAndUpdate(
        id,
        { $set: payload },
        {
          new: true,
          runValidators: true,
        }
      );
    if (!updatedPurchase) {
      throw new ApiError_1.default(
        http_status_1.default.NOT_FOUND,
        "Purchase not found"
      );
    }
    return;
  });
const deletePurchase = (id) =>
  __awaiter(void 0, void 0, void 0, function* () {
    const deletedPurchase =
      yield manufacturePurchase_model_1.ManufacturePurchase.findByIdAndDelete(
        id
      );
    if (!deletedPurchase) {
      throw new ApiError_1.default(
        http_status_1.default.NOT_FOUND,
        "Purchase not found"
      );
    }
    return;
  });
exports.manufacturePurchaseService = {
  createPurchase,
  getAllPurchases,
  getSinglePurchase,
  updatePurchase,
  deletePurchase,
};
