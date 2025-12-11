import express from "express";
import { manufacturePurchaseController } from "./manufacturePurchase.controller";
import { verifyToken } from "../../../../helpers/verify.token";

const router = express.Router();

router.post(
  "/",
  verifyToken("user_create"),
  manufacturePurchaseController.createPurchase
);

// Get all purchases
router.get("/", manufacturePurchaseController.getAllPurchases);

// Materials-related
router.get(
  "/materials/:materialId",
  manufacturePurchaseController.getMaterialsPurchaseInfo
);

// Supplier-related
router.get(
  "/supplier/:supplierId",
  manufacturePurchaseController.getMaterialsPurchaseForSupplier
);

// Get purchases for a supplier
router.get(
  "/supplier-info/:supplierId",
  manufacturePurchaseController.getPurchaseForSupplier
);

// Get purchase by purchaseId (must be last)
router.get(
  "/:purchaseId",
  manufacturePurchaseController.getMaterialsPurchaseById
);

export const manufacturePurchaseRoutes = router;
