import express from "express";
import {
  getRoles,
  updateRole,
  deleteRole,
  createRole,
} from "./role.controllers";
import { verifyToken } from "../../../../helpers/verify.token";

const router = express.Router();

router.get("/", verifyToken("roleShow"), getRoles);
router.post("/", verifyToken("roleCreate"), createRole);
router.patch("/", verifyToken("roleUpdate"), updateRole);
router.delete("/", verifyToken("roleDelete"), deleteRole);

export const RoleRoutes = router;
