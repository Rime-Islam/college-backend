import express from "express";
import { SellingProductController } from "./sellingProduct.controller";

const router = express.Router();

router.post("/",SellingProductController.createSellingProduct);
router.get("/", SellingProductController.getAllSellingProducts);
router.get("/:id", SellingProductController.getSingleSellingProduct);
router.patch("/:id", SellingProductController.updateSellingProduct);
router.delete("/:id", SellingProductController.deleteSellingProduct);

export const SellingProductRoutes = router;