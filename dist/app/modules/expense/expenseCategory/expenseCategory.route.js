"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExpenseCategoryRoutes = void 0;
const express_1 = __importDefault(require("express"));
const expenseCategory_controller_1 = require("./expenseCategory.controller");
const router = express_1.default.Router();
// Create category
router.post("/", expenseCategory_controller_1.ExpenseCategoryController.createExpenseCategory);
// Get all categories
router.get("/", expenseCategory_controller_1.ExpenseCategoryController.getAllExpenseCategories);
// Get single category
router.get("/:id", expenseCategory_controller_1.ExpenseCategoryController.getSingleExpenseCategory);
// Update category
router.patch("/:id", expenseCategory_controller_1.ExpenseCategoryController.updateExpenseCategory);
// Delete category
router.delete("/:id", expenseCategory_controller_1.ExpenseCategoryController.deleteExpenseCategory);
exports.ExpenseCategoryRoutes = router;
