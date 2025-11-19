import express from "express";
import { BranchController } from "./branch.controller";


const router = express.Router();

router.post("/", BranchController.createBranch);
router.get("/", BranchController.getAllBranches);
router.get("/:id", BranchController.getSingleBranch);
router.patch("/:id", BranchController.updateBranch);
router.delete("/:id", BranchController.deleteBranch);

export const BranchRoutes = router;