import express from 'express';  
import { CashBalanceRoute } from './cashBalance/cashBalance.route';
import { BankBalanceRoute } from './bankBalance/bankBalance.route';
export const WalletRouter = express.Router();
const wallet = [
  {
    path: '/cash',
    route: CashBalanceRoute,
  },{
    path: '/bank',
    route: BankBalanceRoute,
  },

];
wallet.forEach((route) => {
  WalletRouter.use(route.path, route.route);
});
 