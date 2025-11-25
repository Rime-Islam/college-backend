"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.CashBalanceRoute = void 0;
const express_1 = __importDefault(require("express"));
const cashBalance_controller_1 = require("./cashBalance.controller");
// import { verifyToken } from "../../../helpers/verify.token";
const router = express_1.default.Router();
// Create initial cash balance
router.post("/", 
// verifyToken("walletCreate"),
cashBalance_controller_1.CashBalanceController.createCashBalance);
// Get current cash balance
router.get("/", 
// verifyToken("walletShow"),
cashBalance_controller_1.CashBalanceController.getCashBalance);
// // Update full cash balance amount
// router.patch(
//   "/",
//   // verifyToken("walletUpdate"),
//   CashBalanceController.updateCashBalance
// );
// Update cash balance
router.patch("/balance", 
// verifyToken("walletUpdate"),
cashBalance_controller_1.CashBalanceController.changeCashBalance);
exports.CashBalanceRoute = router;
