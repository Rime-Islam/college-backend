"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.OrderRoutes = void 0;
const express_1 = __importDefault(require("express"));
const order_controller_1 = require("./order.controller");
// import { verifyToken } from "../../../helpers/verify.token";
const router = express_1.default.Router();
// Create order
router.post("/", 
//   verifyToken("orderCreate"),
order_controller_1.OrderController.createOrder);
// Get all orders
router.get("/", 
//   verifyToken("orderList"),
order_controller_1.OrderController.getAllOrders);
// Get single order
router.get("/:id", 
//   verifyToken("orderShow"),
order_controller_1.OrderController.getSingleOrder);
// Update order
router.patch("/:id", 
//   verifyToken("orderUpdate"),
order_controller_1.OrderController.updateOrder);
// Delete order
router.delete("/:id", 
//   verifyToken("orderDelete"),
order_controller_1.OrderController.deleteOrder);
exports.OrderRoutes = router;
