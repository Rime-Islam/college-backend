import express from "express";
import {
  getRoles,
  updateRole,
  deleteRole,
  createRole,
  getARole,
} from "./role.controllers";
// import { verifyToken } from "../../../../helpers/verify.token";

const router = express.Router();

router.get("/", /* verifyToken("role_show"), */ getRoles);
router.post("/", /* verifyToken("role_create"), */ createRole);
router.get("/:id", /* verifyToken("role_create"), */ getARole);
router.patch("/", /* verifyToken("role_update"), */ updateRole);
router.delete("/:id", /* verifyToken("role_delete"), */ deleteRole);


export const RoleRoutes = router;
