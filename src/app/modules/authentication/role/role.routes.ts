import express from "express";
import {
  getRoles,
  updateRole,
  deleteRole,
  createRole,
} from "./role.controllers";
// import { verifyToken } from "../../../../helpers/verify.token";

const router = express.Router();

router.get("/", /* verifyToken("role_show"), */ getRoles);
router.post("/", /* verifyToken("role_create"), */ createRole);
router.patch("/", /* verifyToken("role_update"), */ updateRole);
router.delete("/", /* verifyToken("role_delete"), */ deleteRole);

export const RoleRoutes = router;
