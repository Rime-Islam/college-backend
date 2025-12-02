import express from "express";
import { manufactureMaterialController } from "./manufactureMaterial.controller";

const router = express.Router();

router.post("/", manufactureMaterialController.createMaterial);
router.get("/", manufactureMaterialController.getAllMaterials);
router.get("/info/:id", manufactureMaterialController.getSingleMaterialInfo);
router.get("/:id", manufactureMaterialController.getSingleMaterial);
router.patch("/:id", manufactureMaterialController.updateMaterial);
// router.delete("/:id", manufactureMaterialController.deleteMaterial);

export const manufactureMaterialRoutes = router;