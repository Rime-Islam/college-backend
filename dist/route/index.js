"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const user_route_1 = require("../app/modules/authentication/user/user.route");
const order_route_1 = require("../app/modules/order/order.route");
const supplier_route_1 = require("../app/modules/supplier/supplier.route");
const branch_route_1 = require("../app/modules/branch/branch.route");
const manufacture_route_1 = require("../app/modules/manufacture/manufacture.route");
const product_route_1 = require("../app/modules/product/product/product.route");
const auth_route_1 = require("../app/modules/authentication/auth.route");
const wallet_route_1 = require("../app/modules/wallet/wallet.route");
const expense_route_1 = require("../app/modules/expense/expense.route");
const stock_route_1 = require("../app/modules/stock/stock.route");
const ledger_route_1 = require("../app/modules/ledger/ledger.route");
const router = express_1.default.Router();
const moduleRoutes = [
    {
        path: "/users",
        route: user_route_1.UserRoutes,
    },
    {
        path: "/orders",
        route: order_route_1.OrderRoutes,
    },
    {
        path: "/suppliers",
        route: supplier_route_1.SupplierRoutes,
    },
    {
        path: "/manufacture",
        route: manufacture_route_1.ManufactureRouter,
    },
    {
        path: "/branches",
        route: branch_route_1.BranchRoutes,
    },
    {
        path: "/product",
        route: product_route_1.ProductRoutes,
    },
    {
        path: "/auth",
        route: auth_route_1.AuthenticationRouter,
    },
    {
        path: "/wallet",
        route: wallet_route_1.WalletRouter,
    },
    {
        path: "/expense",
        route: expense_route_1.ExpenseModuleRoutes,
    },
    {
        path: "/stock",
        route: stock_route_1.StockRoutes,
    },
    {
        path: "/ledger",
        route: ledger_route_1.LedgerRoutes,
    },
];
moduleRoutes.forEach((route) => {
    router.use(route.path, route.route);
});
exports.default = router;
