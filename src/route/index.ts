import express from "express";
import { UserRoutes } from "../app/modules/authentication/user/user.route";
import { OrderRoutes } from "../app/modules/order/order.route";
import { SupplierRoutes } from "../app/modules/supplier/supplier.route";
import { BranchRoutes } from "../app/modules/branch/branch.route";
import { ManufactureRouter } from "../app/modules/manufacture/manufacture.route";
import { ProductRoutes } from "../app/modules/product/product/product.route";
import { SellingProductRoutes } from "../app/modules/product/sellingProduct/sellingProduct.route";
import { AuthenticationRouter } from "../app/modules/authentication/auth.route";
import { WalletRouter } from "../app/modules/wallet/wallet.route";
import { ExpenseModuleRoutes } from "../app/modules/expense/expense.route";
import { StockRoutes } from "../app/modules/stock/stock.route";

const router = express.Router();

const moduleRoutes = [
  {
    path: "/users",
    route: UserRoutes,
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
    path: "/selling_product",
    route: SellingProductRoutes,
  },
  {
    path: "/auth",
    route: AuthenticationRouter,
  },
  {
    path: "/wallet",
    route: WalletRouter,
  },  {
    path: "/expense",
    route: ExpenseModuleRoutes,
  },
  {
    path: "/stock",
    route: StockRoutes,
  },
];

moduleRoutes.forEach((route) => {
  router.use(route.path, route.route);
});

export default router;
