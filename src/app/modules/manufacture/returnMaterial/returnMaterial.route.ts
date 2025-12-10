import express from "express";
import { ReturnMaterialsController } from "./returnMaterial.controller";

const router = express.Router();

router.post("/", ReturnMaterialsController.createReturnMaterial);

router.get("/", ReturnMaterialsController.getAllReturnMaterials);

router.get("/:id", ReturnMaterialsController.getSingleReturnMaterial);

router.patch("/:id", ReturnMaterialsController.updateReturnMaterial);

router.delete("/:id", ReturnMaterialsController.deleteReturnMaterial);

export const ReturnMaterialsRoutes = router;
