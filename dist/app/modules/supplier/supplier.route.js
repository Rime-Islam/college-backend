"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SupplierRoutes = void 0;
const express_1 = __importDefault(require("express"));
const supplier_controller_1 = require("./supplier.controller");
const router = express_1.default.Router();
router.get("/", supplier_controller_1.SupplierController.getSuppliers);
router.get("/:id", supplier_controller_1.SupplierController.getSupplierById);
router.post("/", supplier_controller_1.SupplierController.createSupplier);
router.patch("/:id", supplier_controller_1.SupplierController.updateSupplier);
router.delete("/:id", supplier_controller_1.SupplierController.deleteSupplier);
exports.SupplierRoutes = router;
