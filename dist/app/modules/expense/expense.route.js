"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ExpenseModuleRoutes = void 0;
const express_1 = __importDefault(require("express"));
const expenseCategory_route_1 = require("./expenseCategory/expenseCategory.route");
const expense_route_1 = require("./expense/expense.route");
const router = express_1.default.Router();
router.use("/category", expenseCategory_route_1.ExpenseCategoryRoutes);
router.use("/", expense_route_1.ExpenseRoutes);
exports.ExpenseModuleRoutes = router;
