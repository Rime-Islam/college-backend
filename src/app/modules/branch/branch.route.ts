import express from "express";
import { BranchController } from "./branch.controller";
// import { verifyToken } from "../../../helpers/verify.token";

const router = express.Router();

// Create branch
router.post(
  "/",
  //   verifyToken("branch_create"),
  BranchController.createBranch
);

// Get all branches
router.get(
  "/",
  //   verifyToken("branch_list"),
  BranchController.getAllBranches
);

// Get single branch
router.get(
  "/:id",
  //   verifyToken("branch_show"),
  BranchController.getSingleBranch
);

// Update branch
router.patch(
  "/:id",
  //   verifyToken("branch_update"),
  BranchController.updateBranch
);

// Delete branch
router.delete(
  "/:id",
  //   verifyToken("branch_delete"),
  BranchController.deleteBranch
);

export const BranchRoutes = router;
