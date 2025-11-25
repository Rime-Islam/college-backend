"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WalletRouter = void 0;
const express_1 = __importDefault(require("express"));
const cashBalance_route_1 = require("./cashBalance/cashBalance.route");
const bankBalance_route_1 = require("./bankBalance/bankBalance.route");
exports.WalletRouter = express_1.default.Router();
const wallet = [
    {
        path: '/cash',
        route: cashBalance_route_1.CashBalanceRoute,
    }, {
        path: '/bank',
        route: bankBalance_route_1.BankBalanceRoute,
    },
];
wallet.forEach((route) => {
    exports.WalletRouter.use(route.path, route.route);
});
