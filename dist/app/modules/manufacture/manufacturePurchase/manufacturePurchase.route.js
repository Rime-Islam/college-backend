"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.manufacturePurchaseRoutes = void 0;
const express_1 = __importDefault(require("express"));
const manufacturePurchase_controller_1 = require("./manufacturePurchase.controller");
const router = express_1.default.Router();
router.post("/", manufacturePurchase_controller_1.manufacturePurchaseController.createPurchase);
router.get("/", manufacturePurchase_controller_1.manufacturePurchaseController.getAllPurchases);
router.get("/:id", manufacturePurchase_controller_1.manufacturePurchaseController.getSinglePurchase);
// Note: Update and Delete Not allowed for purchase records
// router.patch("/:id", manufacturePurchaseController.updatePurchase);
// router.delete("/:id", manufacturePurchaseController.deletePurchase);
exports.manufacturePurchaseRoutes = router;
