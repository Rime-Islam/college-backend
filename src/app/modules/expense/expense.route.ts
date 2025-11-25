import express from "express";
import { ExpenseCategoryRoutes } from "./expenseCategory/expenseCategory.route";
import { ExpenseRoutes } from "./expense/expense.route";

const router = express.Router();

router.use("/category", ExpenseCategoryRoutes);
router.use("/", ExpenseRoutes);

export const ExpenseModuleRoutes = router;
