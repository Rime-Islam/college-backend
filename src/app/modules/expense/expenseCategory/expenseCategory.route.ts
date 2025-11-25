import express from "express";
import { ExpenseCategoryController } from "./expenseCategory.controller";

const router = express.Router();

// Create category
router.post("/", ExpenseCategoryController.createExpenseCategory);

// Get all categories
router.get("/", ExpenseCategoryController.getAllExpenseCategories);

// Get single category
router.get("/:id", ExpenseCategoryController.getSingleExpenseCategory);

// Update category
router.patch("/:id", ExpenseCategoryController.updateExpenseCategory);

// Delete category
router.delete("/:id", ExpenseCategoryController.deleteExpenseCategory);

export const ExpenseCategoryRoutes = router;
