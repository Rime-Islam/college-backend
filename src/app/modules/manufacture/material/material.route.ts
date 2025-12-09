import express from "express";
import { MaterialController } from "./material.controller";

const router = express.Router();

router.post("/", MaterialController.createMaterial);
router.get("/", MaterialController.getAllMaterials);
router.get("/active", MaterialController.getActiveMaterials);
router.get("/info/:id", MaterialController.getSingleMaterialInfo);
router.get("/:id", MaterialController.getSingleMaterial);
router.patch("/:id", MaterialController.updateMaterial);
// router.delete("/:id", MaterialController.deleteMaterial);

export const MaterialRoutes = router;
