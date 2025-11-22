import express from 'express';
import { MaterialsRoutes } from './material/material.route';
import { PurchaseRoutes } from './manufacturePurchase/purchase.route';
const ManufactureRouter = express.Router();
const manufacture = [
  {
    path: '/materials',
    route: MaterialsRoutes,
  },{
    path: '/purchases',
    route: PurchaseRoutes,
  },

];
manufacture.forEach((route) => {
  ManufactureRouter.use(route.path, route.route);
});

export default ManufactureRouter;