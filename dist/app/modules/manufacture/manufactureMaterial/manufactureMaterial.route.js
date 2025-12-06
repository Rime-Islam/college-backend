"use strict";
var __importDefault =
  (this && this.__importDefault) ||
  function (mod) {
    return mod && mod.__esModule ? mod : { default: mod };
  };
Object.defineProperty(exports, "__esModule", { value: true });
exports.MaterialRoutes = void 0;
const express_1 = __importDefault(require("express"));
const Material_controller_1 = require("./Material.controller");
const router = express_1.default.Router();
router.post("/", Material_controller_1.MaterialController.createMaterial);
router.get("/", Material_controller_1.MaterialController.getAllMaterials);
router.get("/:id", Material_controller_1.MaterialController.getSingleMaterial);
router.patch("/:id", Material_controller_1.MaterialController.updateMaterial);
// router.delete("/:id", MaterialController.deleteMaterial);
exports.MaterialRoutes = router;
