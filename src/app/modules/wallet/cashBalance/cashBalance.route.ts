import express from "express";
import { CashBalanceController } from "./cashBalance.controller";
// import { verifyToken } from "../../../helpers/verify.token";

const router = express.Router();

// Get current cash balance
router.get(
  "/",
  // verifyToken("walletShow"),
  CashBalanceController.getCashBalance
);
router.post(
  "/",
  // verifyToken("walletShow"),
  CashBalanceController.createCashBalance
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
);router.patch(
  "/balance_cash_to_bank",
  // verifyToken("walletUpdate"),
  CashBalanceController.changeCashBalanceToBank
);
router.get(
  "/balance_history",
  // verifyToken("walletUpdate"),
  CashBalanceController.balanceHistory
);

export const CashBalanceRoute = router;
