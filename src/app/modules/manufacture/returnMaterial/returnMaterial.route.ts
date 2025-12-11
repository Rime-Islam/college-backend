import express from "express";
import { ReturnMaterialsController } from "./returnMaterial.controller";

const router = express.Router();

router.post("/", ReturnMaterialsController.createReturnMaterial);

router.get("/", ReturnMaterialsController.getAllReturnMaterials);

router.get("/:id", ReturnMaterialsController.getSingleReturnMaterial);

router.get("/supplier/:supplierId", ReturnMaterialsController.ReturnMaterialBySupplierId);

router.patch("/:id", ReturnMaterialsController.updateReturnMaterial);

export const ReturnMaterialsRoutes = router;
