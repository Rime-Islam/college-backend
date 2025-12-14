import express from "express";
import { verifyToken } from "../../../../helpers/verify.token";
import { ProductProductionController } from "./productProduction.controller";

const router = express.Router();

router.post("/", verifyToken("user_create"), ProductProductionController.createProductProduction);
router.get("/", ProductProductionController.getAllProductProduction);
router.get("/product/:productId", ProductProductionController.getProductionForDamageGoods);
router.get("/:productId", ProductProductionController.geProductionByProductId);

export const ProductProductionRoutes = router;
