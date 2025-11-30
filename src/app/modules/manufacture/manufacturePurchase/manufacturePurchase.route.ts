import express from "express";
import { manufacturePurchaseController } from "./manufacturePurchase.controller";
import { verifyToken } from "../../../../helpers/verify.token";

const router = express.Router();

router.post("/", verifyToken("user_create"), manufacturePurchaseController.createPurchase);
router.get("/", manufacturePurchaseController.getAllPurchases);
router.get("/:id", manufacturePurchaseController.getSinglePurchase);

// Note: Update and Delete Not allowed for purchase records

// router.patch("/:id", manufacturePurchaseController.updatePurchase);
// router.delete("/:id", manufacturePurchaseController.deletePurchase);

export const manufacturePurchaseRoutes = router;
