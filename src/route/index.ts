import express from 'express';
import { UserRoutes } from '../app/modules/user/user.route';
import { OrderRoutes } from '../app/modules/order/order.route';
import { SupplierRoutes } from '../app/modules/supplier/supplier.route';

const router = express.Router();

const moduleRoutes = [
  {
    path: '/users',
    route: UserRoutes,
  },
  {
    path: '/orders',
    route: OrderRoutes,
  },
  {
    path: '/suppliers',
    route: SupplierRoutes,
  },

];


moduleRoutes.forEach((route) => {
  router.use(route.path, route.route);
});

export default router;