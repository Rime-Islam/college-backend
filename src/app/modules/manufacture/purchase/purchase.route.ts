import express from "express";
import { PurchaseController } from "./purchase.controller";

const router = express.Router();

router.post("/", PurchaseController.createPurchase);
router.get("/", PurchaseController.getAllPurchases);
router.get("/:id", PurchaseController.getSinglePurchase);

// Note: Update and Delete Not allowed for purchase records

// router.patch("/:id", PurchaseController.updatePurchase);
// router.delete("/:id", PurchaseController.deletePurchase);

export const PurchaseRoutes = router;
