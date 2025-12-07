import express from "express";
import { UserRoutes } from "../app/modules/authentication/user/user.route";
import { OrderRoutes } from "../app/modules/orders/order/order.route";
import { SupplierRoutes } from "../app/modules/supplier/supplier.route";
import { BranchRoutes } from "../app/modules/branch/branch.route";
import { ManufactureRouter } from "../app/modules/manufacture/manufacture.route";
import { ProductRoutes } from "../app/modules/products/product/product.route";
import { AuthenticationRouter } from "../app/modules/authentication/auth.route";
import { WalletRouter } from "../app/modules/wallet/wallet.route";
import { ExpenseModuleRoutes } from "../app/modules/expense/expense.route";
import { StockRoutes } from "../app/modules/stock/stock.route";
import { LedgerRoutes } from "../app/modules/ledger/ledger.route";
import { CustomerRoutes } from "../app/modules/customer/customer.route";
import SiteSettingsRouter from "../app/modules/siteSettings/siteSettings.route";
import { CategoryRoutes } from "../app/modules/products/category/categoryRoute";
import { ProductProductionRoutes } from "../app/modules/products/productProduction/productProduction.route";

const router = express.Router();

const moduleRoutes = [
  {
    path: "/users",
    route: UserRoutes,
  },
  {
    path: "/customers",
    route: CustomerRoutes,
  },
  {
    path: "/orders",
    route: OrderRoutes,
  },
  {
    path: "/suppliers",
    route: SupplierRoutes,
  },
  {
    path: "/manufacture",
    route: ManufactureRouter,
  },
  {
    path: "/branches",
    route: BranchRoutes,
  },
  {
    path: "/product",
    route: ProductRoutes,
  },
  {
    path: "/production-product",
    route: ProductProductionRoutes,
  },
  {
    path: "/category",
    route: CategoryRoutes,
  },
  {
    path: "/auth",
    route: AuthenticationRouter,
  },
  {
    path: "/wallet",
    route: WalletRouter,
  },
  {
    path: "/expense",
    route: ExpenseModuleRoutes,
  },
  {
    path: "/stock",
    route: StockRoutes,
  },
  {
    path: "/ledger",
    route: LedgerRoutes,
  },
  {
    path: "/site_settings",
    route: SiteSettingsRouter,
  },
];

moduleRoutes.forEach((route) => {
  router.use(route.path, route.route);
});

export default router;
