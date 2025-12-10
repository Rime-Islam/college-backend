import express from "express";
import { MaterialRoutes } from "./material/material.route";
import { manufacturePurchaseRoutes } from "./ManufacturePurchase/manufacturePurchaseRoute";
import { ReturnMaterialsRoutes } from "./returnMaterial/returnMaterial.route";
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
  {
    path: "/return",
    route: ReturnMaterialsRoutes,
  },
];
manufacture.forEach((route) => {
  ManufactureRouter.use(route.path, route.route);
});
