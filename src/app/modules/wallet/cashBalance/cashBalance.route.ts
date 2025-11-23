import express from "express";
import { CashBalanceController } from "./cashBalance.controller";
// import { verifyToken } from "../../../helpers/verify.token";

const router = express.Router();

// Create initial cash balance
router.post(
  "/",
  // verifyToken("walletCreate"),
  CashBalanceController.createCashBalance
);

// Get current cash balance
router.get(
  "/",
  // verifyToken("walletShow"),
  CashBalanceController.getCashBalance
);

// // Update full cash balance amount
// router.patch(
//   "/",
//   // verifyToken("walletUpdate"),
//   CashBalanceController.updateCashBalance
// );

// Update cash balance
router.patch(
  "/balance",
  // verifyToken("walletUpdate"),
  CashBalanceController.changeCashBalance
);

export const CashBalanceRoute = router;
