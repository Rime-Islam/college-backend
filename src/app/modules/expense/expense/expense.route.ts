import express from "express";
import { ExpenseController } from "./expense.controller";
import { FileUploadHelper } from "../../../../helpers/fileUploadHelpers";

const router = express.Router();

// Create Expense
router.post(
  "/supplier_payment",
  FileUploadHelper.ImageUpload.fields([
    { name: "expense_voucher", maxCount: 1 },
  ]),
  ExpenseController.supplierPayment
);
// Create general Expense
router.post(
  "/general",
  FileUploadHelper.ImageUpload.fields([
    { name: "expense_voucher", maxCount: 1 },
  ]),
  ExpenseController.generalExpense
);

router.post("/damage-goods", ExpenseController.createDamageGoods);
router.post(
  "/customer",
  FileUploadHelper.ImageUpload.fields([
    { name: "expense_voucher", maxCount: 1 },
  ]),
  ExpenseController.createCustomerPayment
);
// router.post("/", ExpenseController.createExpense);

// Get All Expenses
router.get("/", ExpenseController.getAllExpenses);

// Get All Expenses by Supplier id
router.get(
  "/supplier_payment/:supplier_id",
  ExpenseController.getAllSupplierPaymentExpenses
);

// Get Single Expense
router.get("/:id", ExpenseController.getSingleExpense);

// Update Expense
router.patch("/:id", ExpenseController.updateExpense);

// Delete Expense
router.delete("/:id", ExpenseController.deleteExpense);

export const ExpenseRoutes = router;
