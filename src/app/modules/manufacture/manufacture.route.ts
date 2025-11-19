import express from "express";
import { ManufactureController } from "./manufacture.controller";

const router = express.Router();

router.post("/", ManufactureController.createManufacture);
router.get("/", ManufactureController.getAllManufactures);
router.get("/:id", ManufactureController.getSingleManufacture);
router.patch("/:id", ManufactureController.updateManufacture);
router.delete("/:id", ManufactureController.deleteManufacture);

export const ManufactureRoutes = router;