import express from "express";
import { BankBalanceController } from "./bankBalance.controller";
// import { verifyToken } from "../../../helpers/verify.token";

const router = express.Router();

// Create bank account
router.post(
  "/",
  // verifyToken("walletCreate"),
  BankBalanceController.createBankBalance
);
// Create bank account
router.patch(
  "/balance_bank_transfer",
  // verifyToken("walletCreate"),
  BankBalanceController.balanceTransferToBank
);

// Create bank account
router.patch(
  "/balance_cash_transfer",
  // verifyToken("walletCreate"),
  BankBalanceController.balanceTransferToCash
);

// Get all bank accounts
router.get(
  "/",
  // verifyToken("walletShow"),
  BankBalanceController.getAllBankBalances
);

// Update ONLY the balance
router.patch(
  "/balance",

  // verifyToken("walletUpdate"),
  BankBalanceController.changeBankBalance
);
router.patch(
  "/update_status/:bank_id",

  // verifyToken("walletUpdate"),
  BankBalanceController.update_status
);

// Get single bank account
router.get(
  "/:id",
  // verifyToken("walletShow"),
  BankBalanceController.getSingleBankBalance
);

// Update bank account INFO (NOT balance)
router.patch(
  "/:id",
  // verifyToken("walletUpdate"),
  BankBalanceController.updateInfoBankBalance
);
router.get(
  "/balance_history",
  // verifyToken("walletUpdate"),
  BankBalanceController.balanceHistory
);
router.get(
  "/balance_history/:bank_id",
  // verifyToken("walletUpdate"),
  BankBalanceController.balanceHistoryById
);

export const BankBalanceRoute = router;
