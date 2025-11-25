
import express from "express"; 
import { ExpenseController } from "./expense.controller";

const router = express.Router();

// Create Expense
router.post("/", ExpenseController.createExpense);

// Get All Expenses (with filters + pagination)
router.get("/", ExpenseController.getAllExpenses);

// Get Single Expense
router.get("/:id", ExpenseController.getSingleExpense);

// Update Expense
router.patch("/:id", ExpenseController.updateExpense);

// Delete Expense
router.delete("/:id", ExpenseController.deleteExpense);

export const ExpenseRoutes = router;
