"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExpenseRoutes = void 0;
const express_1 = __importDefault(require("express"));
const expense_controller_1 = require("./expense.controller");
const router = express_1.default.Router();
// Create Expense
router.post("/", expense_controller_1.ExpenseController.createExpense);
// Get All Expenses (with filters + pagination)
router.get("/", expense_controller_1.ExpenseController.getAllExpenses);
// Get Single Expense
router.get("/:id", expense_controller_1.ExpenseController.getSingleExpense);
// Update Expense
router.patch("/:id", expense_controller_1.ExpenseController.updateExpense);
// Delete Expense
router.delete("/:id", expense_controller_1.ExpenseController.deleteExpense);
exports.ExpenseRoutes = router;
