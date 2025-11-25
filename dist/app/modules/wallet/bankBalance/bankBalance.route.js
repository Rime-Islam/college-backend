"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BankBalanceRoute = void 0;
const express_1 = __importDefault(require("express"));
const bankBalance_controller_1 = require("./bankBalance.controller");
// import { verifyToken } from "../../../helpers/verify.token";
const router = express_1.default.Router();
// Create bank account
router.post("/", 
// verifyToken("walletCreate"),
bankBalance_controller_1.BankBalanceController.createBankBalance);
// Get all bank accounts
router.get("/", 
// verifyToken("walletShow"),
bankBalance_controller_1.BankBalanceController.getAllBankBalances);
// Update ONLY the balance
router.patch("/balance", 
// verifyToken("walletUpdate"),
bankBalance_controller_1.BankBalanceController.changeBankBalance);
// Get single bank account
router.get("/:id", 
// verifyToken("walletShow"),
bankBalance_controller_1.BankBalanceController.getSingleBankBalance);
// Update bank account INFO (NOT balance)
router.patch("/:id", 
// verifyToken("walletUpdate"),
bankBalance_controller_1.BankBalanceController.updateInfoBankBalance);
exports.BankBalanceRoute = router;
