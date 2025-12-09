import express from "express";
import { ReturnMaterialsController } from "./returnMaterial.controller";

const router = express.Router();

router.post("/", ReturnMaterialsController.createReturnMaterial);


export const ReturnMaterialsRoutes = router;
