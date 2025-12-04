import express, { Router } from "express";
import { CashBalanceRoute } from "./cashBalance/cashBalance.route";
import { BankBalanceRoute } from "./bankBalance/bankBalance.route";
import { getWalletAllHistory } from "./wallet.service";
export const WalletRouter = express.Router();

const walletRoute = Router();
walletRoute.get("/balance_history",getWalletAllHistory);

const wallet = [
  {
    path: "/cash",
    route: CashBalanceRoute,
  },
  {
    path: "/bank",
    route: BankBalanceRoute,
  },
  {
    path: "/",
    route: walletRoute,
  },
];
wallet.forEach((route) => {
  WalletRouter.use(route.path, route.route);
});
