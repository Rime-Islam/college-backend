import express from "express";
import { UserController } from "./user.controller";
import { verifyToken } from "../../../../helpers/verify.token";

const router = express.Router();

router.post("/register", UserController.createUser);
router.post("/login", UserController.loginUser);
router.post("/logout", UserController.logoutUser);

router.patch(
  "/change_password",
  verifyToken("self"),
  UserController.changePassword
);
router.patch("/", verifyToken("self"), UserController.updateUser);
router.get("/", verifyToken("self"), UserController.getUser);

export const UserRoutes = router;
