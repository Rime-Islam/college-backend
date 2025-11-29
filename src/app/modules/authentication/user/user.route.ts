import express from "express";
import { UserController } from "./user.controller";
import { verifyToken } from "../../../../helpers/verify.token";

const router = express.Router();

router.post("/register", UserController.createUser);
router.post("/login", UserController.loginUser);
router.post("/logout", UserController.logoutUser);

//user can action-------------------------------------------
router.patch(
  "/change_password",
  verifyToken("self"),
  UserController.changePassword
);

router.get("/", verifyToken("self"), UserController.getMe);

router.patch(
  "/change_password",
  verifyToken("self"),
  UserController.changePassword
);

router.get("/:user_id", UserController.getUser);

//authority can action--------------------------------------------

router.get(
  "/users/:user_id",
  /*  verifyToken("stuff_view"), */ UserController.getUserAsAuth
);
router.patch(
  "/",
  /*  verifyToken("stuff_update"), */ UserController.updateUser
);
router.patch(
  "/:user_id",
  /* verifyToken("stuff_role_assign"), */ UserController.updateUserRole
);
export const UserRoutes = router;
