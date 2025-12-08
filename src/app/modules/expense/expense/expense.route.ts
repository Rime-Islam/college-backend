
import express from "express"; 
import { ExpenseController } from "./expense.controller";

const router = express.Router();

// Create Expense
router.post("/supplier_payment", ExpenseController.supplierPayment);
// router.post("/", ExpenseController.createExpense);

// Get All Expenses 
router.get("/", ExpenseController.getAllExpenses);

// Get Single Expense
router.get("/:id", ExpenseController.getSingleExpense);

// Update Expense
router.patch("/:id",  ExpenseController.updateExpense);

// Delete Expense
router.delete("/:id", ExpenseController.deleteExpense);

export const ExpenseRoutes = router;
