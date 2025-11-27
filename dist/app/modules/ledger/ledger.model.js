"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Ledger = void 0;
const mongoose_1 = __importStar(require("mongoose"));
const ledgerSchema = new mongoose_1.Schema({
    ledger_id: { type: String, required: true, trim: true },
    ledger_title: { type: String, required: true, trim: true },
    ledger_category: { type: String, required: true, trim: true },
    ledger_debit_amount: { type: Number, default: 0, min: 0 },
    ledger_credit_amount: { type: Number, default: 0, min: 0 },
    payment_by: {
        type: String,
        enum: ["cash", "bank", null],
        default: null,
    },
    ledger_balance: { type: Number, default: 0 },
    ledger_notes: { type: String, trim: true, default: "" },
    created_by: { type: mongoose_1.Schema.Types.ObjectId, ref: "user", required: true },
}, { timestamps: true });
ledgerSchema.pre("validate", function (next) {
    return __awaiter(this, void 0, void 0, function* () {
        if (!this.isNew)
            return next();
        const words = this.ledger_category.split(/[\s_]+/); // split by _ or space
        const prefix = "L" +
            words
                .map(w => w[0])
                .join("")
                .toUpperCase();
        const last = yield mongoose_1.default.model("ledger").findOne().sort({ createdAt: -1 });
        let nextNumber = 1;
        if (last === null || last === void 0 ? void 0 : last.ledger_id) {
            const numberExtract = last.ledger_id.match(/\d+$/);
            if (numberExtract)
                nextNumber = parseInt(numberExtract[0]) + 1;
        }
        this.ledger_id = prefix + String(nextNumber).padStart(4, "0");
        next();
    });
});
exports.Ledger = mongoose_1.default.models.Ledger ||
    mongoose_1.default.model("ledger", ledgerSchema);
