"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.StockRoutes = void 0;
const express_1 = __importDefault(require("express"));
const stock_controller_1 = require("./stock.controller");
const router = express_1.default.Router();
router.get("/", stock_controller_1.StockController.getAllStocks);
router.get("/:id", stock_controller_1.StockController.getSingleStock);
router.patch("/:id", stock_controller_1.StockController.updateStock);
// router.delete("/:id", StockController.deleteStock);
exports.StockRoutes = router;
