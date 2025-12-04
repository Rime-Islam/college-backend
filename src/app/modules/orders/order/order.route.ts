import express from "express";
import { OrderController } from "./order.controller"; 
// import { verifyToken } from "../../../helpers/verify.token";

const router = express.Router();

// Create order
router.post(
  "/",
//   verifyToken("orderCreate"),
  OrderController.createOrder
);

// Get all orders
router.get(
  "/",
//   verifyToken("orderList"),
  OrderController.getAllOrders
);

// Get single order
router.get(
  "/:id",
//   verifyToken("orderShow"),
  OrderController.getSingleOrder
);

// Update order
router.patch(
  "/:id",
//   verifyToken("orderUpdate"),
  OrderController.updateOrder
);

// Delete order
router.delete(
  "/:id",
//   verifyToken("orderDelete"),
  OrderController.deleteOrder
);

export const OrderRoutes = router;
