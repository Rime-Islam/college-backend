"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.manufactureMaterialRoutes = void 0;
const express_1 = __importDefault(require("express"));
const manufactureMaterial_controller_1 = require("./manufactureMaterial.controller");
const router = express_1.default.Router();
router.post("/", manufactureMaterial_controller_1.manufactureMaterialController.createMaterial);
router.get("/", manufactureMaterial_controller_1.manufactureMaterialController.getAllMaterials);
router.get("/:id", manufactureMaterial_controller_1.manufactureMaterialController.getSingleMaterial);
router.patch("/:id", manufactureMaterial_controller_1.manufactureMaterialController.updateMaterial);
router.delete("/:id", manufactureMaterial_controller_1.manufactureMaterialController.deleteMaterial);
exports.manufactureMaterialRoutes = router;
