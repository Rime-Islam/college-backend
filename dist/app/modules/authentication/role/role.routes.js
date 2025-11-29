"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoleRoutes = void 0;
const express_1 = __importDefault(require("express"));
const role_controllers_1 = require("./role.controllers");
// import { verifyToken } from "../../../../helpers/verify.token";
const router = express_1.default.Router();
router.get("/", /* verifyToken("role_show"), */ role_controllers_1.getRoles);
router.post("/", /* verifyToken("role_create"), */ role_controllers_1.createRole);
router.get("/:id", /* verifyToken("role_create"), */ role_controllers_1.getARole);
router.patch("/", /* verifyToken("role_update"), */ role_controllers_1.updateRole);
router.delete("/:id", /* verifyToken("role_delete"), */ role_controllers_1.deleteRole);
exports.RoleRoutes = router;
