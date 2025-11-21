import express from 'express';
import { manufactureMaterialRoutes } from './manufactureMaterial/manufactureMaterial.route';
import { manufacturePurchaseRoutes } from './manufacturePurchase/manufacturePurchase.route';
export const ManufactureRouter = express.Router();
const manufacture = [
  {
    path: '/materials',
    route: manufactureMaterialRoutes,
  },{
    path: '/purchases',
    route: manufacturePurchaseRoutes,
  },

];
manufacture.forEach((route) => {
  ManufactureRouter.use(route.path, route.route);
});
 