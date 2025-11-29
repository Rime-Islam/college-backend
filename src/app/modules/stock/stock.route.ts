import express from "express";
import { StockController } from "./stock.controller";
import { verifyToken } from "../../../helpers/verify.token";

const router = express.Router();

router.get("/", StockController.getAllStocks);
router.get("/:id", StockController.getSingleStock);
router.patch(
  "/:id",
  verifyToken("material_create"),
  StockController.updateStock
);
// router.delete("/:id", StockController.deleteStock);

export const StockRoutes = router;
