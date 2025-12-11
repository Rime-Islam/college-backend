import express from "express";
import { SupplierController } from "./supplier.controller";

const router = express.Router();

router.get("/", SupplierController.getSuppliers);

router.get("/active", SupplierController.getAllActiveSuppliers);

router.get("/:id", SupplierController.getSupplierById);

router.post("/", SupplierController.createSupplier);

router.patch("/:id", SupplierController.updateSupplier);
router.patch("/status/:id", SupplierController.changeStatusSupplier);

router.delete("/:id", SupplierController.deleteSupplier);

export const SupplierRoutes = router;
