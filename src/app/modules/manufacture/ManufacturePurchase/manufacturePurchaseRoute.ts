import express from "express";
import { manufacturePurchaseController } from "./manufacturePurchase.controller";
import { verifyToken } from "../../../../helpers/verify.token";

const router = express.Router();

router.post(
  "/",
  verifyToken("user_create"),
  manufacturePurchaseController.createPurchase
);
router.get("/", manufacturePurchaseController.getAllPurchases);
router.get(
  "/materials/:materialId",
  manufacturePurchaseController.getMaterialsPurchaseInfo
);
router.get(
  "/supplier/:supplierId",
  manufacturePurchaseController.getMaterialsPurchaseForSupplier
);
router.get(
  "/:supplierId",
  manufacturePurchaseController.getPurchaseForSupplier
);

export const manufacturePurchaseRoutes = router;
