"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.BranchRoutes = void 0;
const express_1 = __importDefault(require("express"));
const branch_controller_1 = require("./branch.controller");
// import { verifyToken } from "../../../helpers/verify.token";
const router = express_1.default.Router();
// Create branch
router.post("/", 
//   verifyToken("branch_create"),
branch_controller_1.BranchController.createBranch);
// Get all branches
router.get("/", 
//   verifyToken("branch_list"),
branch_controller_1.BranchController.getAllBranches);
// Get single branch
router.get("/:id", 
//   verifyToken("branch_show"),
branch_controller_1.BranchController.getSingleBranch);
// Update branch
router.patch("/:id", 
//   verifyToken("branch_update"),
branch_controller_1.BranchController.updateBranch);
// Delete branch
router.delete("/:id", 
//   verifyToken("branch_delete"),
branch_controller_1.BranchController.deleteBranch);
exports.BranchRoutes = router;
