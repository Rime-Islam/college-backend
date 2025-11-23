import express from "express";
import { BranchController } from "./branch.controller"; 
// import { verifyToken } from "../../../helpers/verify.token";

const router = express.Router();

// Create branch
router.post(
  "/",
//   verifyToken("branchCreate"),
  BranchController.createBranch
);

// Get all branches
router.get(
  "/",
//   verifyToken("branchList"),
  BranchController.getAllBranches
);

// Get single branch
router.get(
  "/:id",
//   verifyToken("branchShow"),
  BranchController.getSingleBranch
);

// Update branch
router.patch(
  "/:id",
//   verifyToken("branchUpdate"),
  BranchController.updateBranch
);

// Delete branch
router.delete(
  "/:id",
//   verifyToken("branchDelete"),
  BranchController.deleteBranch
);

export const BranchRoutes = router;
