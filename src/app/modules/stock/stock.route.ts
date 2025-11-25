import express from "express";
import { OrderController } from "../order/order.controller";

const router = express.Router();

router.post("/", OrderController.createOrder);
router.get("/", OrderController.getAllOrders);
router.get("/:id", OrderController.getSingleOrder);
router.patch("/:order_id", OrderController.updateOrder);
router.delete("/:id", OrderController.deleteOrder);

export const StockRoutes = router;