import express from "express";
import { MaterialRoutes } from "./material/material.route";
import { manufacturePurchaseRoutes } from "./purchase/purchase.route";
export const ManufactureRouter = express.Router();
const manufacture = [
  {
    path: "/materials",
    route: MaterialRoutes,
  },
  {
    path: "/purchases",
    route: manufacturePurchaseRoutes,
  },
];
manufacture.forEach((route) => {
  ManufactureRouter.use(route.path, route.route);
});
