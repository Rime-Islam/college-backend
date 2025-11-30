"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserRoutes = void 0;
const express_1 = __importDefault(require("express"));
const user_controller_1 = require("./user.controller");
const verify_token_1 = require("../../../../helpers/verify.token");
const router = express_1.default.Router();
router.post("/register", user_controller_1.UserController.createUser);
router.post("/login", user_controller_1.UserController.loginUser);
router.post("/logout", user_controller_1.UserController.logoutUser);
//user can action-------------------------------------------
router.patch("/change_password", (0, verify_token_1.verifyToken)("self"), user_controller_1.UserController.changePassword);
router.get("/", (0, verify_token_1.verifyToken)("self"), user_controller_1.UserController.getMe);
router.patch("/change_password", (0, verify_token_1.verifyToken)("self"), user_controller_1.UserController.changePassword);
router.get("/:user_id", user_controller_1.UserController.getUser);
//authority can action--------------------------------------------
router.get("/users/:user_id", 
/*  verifyToken("stuff_view"), */ user_controller_1.UserController.getUserAsAuth);
router.patch("/", 
/*  verifyToken("stuff_update"), */ user_controller_1.UserController.updateUser);
router.patch("/:user_id", 
/* verifyToken("stuff_role_assign"), */ user_controller_1.UserController.updateUserRole);
exports.UserRoutes = router;
