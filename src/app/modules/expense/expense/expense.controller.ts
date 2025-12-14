import { Request, Response } from "express";
import httpStatus from "http-status";
import catchAsync from "../../../../shared/catchAsync";
import sendResponse from "../../../../shared/sendResponse";
import pick from "../../../../shared/pick";
import { paginationFields } from "../../../../constants/paginationConst";
import { ExpenseService } from "./expense.service";
import {
  ICustomerPaymentPayload,
  IExpensePayload,
  IExpensePayloadGeneral,
  IExpensePayloadSupplier,
} from "./expense.interface";
import ApiError from "../../../../errors/ApiError";
import { IWalletParams } from "../../wallet/wallet.service";
import { FileUploadHelper } from "../../../../helpers/fileUploadHelpers";

// Create Expense form supplier
const supplierPayment = catchAsync(async (req: Request, res: Response) => {
  let voucherFile;
  let voucherFile_key;

  if (req.files && "expense_voucher" in req.files) {
    const expense_voucher = req.files["expense_voucher"][0];
    const uploadResult = await FileUploadHelper.uploadToSpaces(expense_voucher);

    voucherFile = uploadResult?.Location;
    voucherFile_key = uploadResult?.Key;
  }

  const data: IExpensePayloadSupplier = JSON.parse(req.body.data);
  if (voucherFile && voucherFile_key) {
    data.expense_voucher = {
      key: voucherFile_key,
      location: voucherFile,
    };
  }

  data.created_by = "692846662edfd869eb6985da";

  if (data.payment_method !== "bank" && data.payment_method !== "cash") {
    throw new ApiError(
      400,
      "Invalid payment method — must be 'cash' or 'bank'"
    );
  }

  if (data.payment_method === "bank" && !data.bank_id) {
    throw new ApiError(400, "Bank payment requires a valid bank_id");
  }
  if (
    data.payment_method === "bank" &&
    (!data.expense_note && !data.expense_voucher)
  ) {
    throw new ApiError(400, "Expense Note or Expense Voucher Required");
  }

  if (data.payment_method === "cash" && data?.bank_id) {
    throw new ApiError(400, "Cash payment should not include bank_id");
  }

  if (!data.expense_amount || data.expense_amount < 0) {
    throw new ApiError(400, "Expense Amount Must Be positive");
  }

  if (!data.expense_supplier_id) {
    throw new ApiError(400, "Supplier Id must be required ");
  }

  const result = await ExpenseService.supplierPayment(data);

  sendResponse(res, {
    status_code: httpStatus.CREATED,
    success: true,
    message: "Expense created successfully",
    data: result,
  });
});

// Create Expense form supplier
const generalExpense = catchAsync(async (req: Request, res: Response) => {
  let voucherFile;
  let voucherFile_key;

  if (req.files && "expense_voucher" in req.files) {
    const file = req.files["expense_voucher"][0];
    const uploadResult = await FileUploadHelper.uploadToSpaces(file);

    voucherFile = uploadResult?.Location;
    voucherFile_key = uploadResult?.Key;
  }

  if (!req.body.data) {
    throw new ApiError(400, "Missing 'data' field in request body");
  }

  let parsed: IExpensePayloadGeneral;

  try {
    parsed = JSON.parse(req.body.data);
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (err) {
    throw new ApiError(400, "Invalid JSON in 'data'");
  }

  const data = { ...parsed };

  // attach file info if uploaded
  if (voucherFile && voucherFile_key) {
    data.expense_voucher = {
      key: voucherFile_key,
      location: voucherFile,
    };
  }
  console.log(data);
  // Add created_by
  data.created_by = "692846662edfd869eb6985da";



  if (!data.payment_method || !["cash", "bank"].includes(data.payment_method)) {
    throw new ApiError(400, "Payment method must be 'cash' or 'bank'");
  }

  if (data.payment_method === "bank" && !data.bank_id) {
    throw new ApiError(400, "Bank payment requires bank_id");
  }

  if (
    data.payment_method === "bank" &&
    (!data.expense_note?.trim() && !data.expense_voucher)
  ) {
    throw new ApiError(400, "Bank payment requires Note OR Voucher");
  }

  if (data.payment_method === "cash" && data.bank_id) {
    throw new ApiError(400, "Cash payment must NOT include bank_id");
  }

  if (!data.expense_amount || data.expense_amount <= 0) {
    throw new ApiError(400, "Expense amount must be positive");
  } 
  const result = await ExpenseService.generalExpense(data);

  return sendResponse(res, {
    status_code: httpStatus.CREATED,
    success: true,
    message: "Expense created successfully",
    data: result,
  });
});

// Create Expense
const createExpense = catchAsync(async (req: Request, res: Response) => {
  let data: IWalletParams & IExpensePayload;

  if (req.body.payment_type === "bank") {
    data = {
      ...req.body,
      expense_note: "Expense: " + req.body.expense_note,
      add_remove_balance: req.body.expense_amount,
      payment_type: "bank",
      bank_id: req.body.bank_id,
    };
  } else {
    data = {
      ...req.body,
      expense_note: "Expense: " + req.body.expense_note,
      add_remove_balance: req.body.expense_amount,
      payment_type: "cash",
    };
  }

  if (data.payment_type !== "cash" && data.payment_type !== "bank") {
    throw new ApiError(
      400,
      "Invalid payment method — must be 'cash' or 'bank'"
    );
  }

  if (data.payment_type === "bank" && !data.bank_id) {
    throw new ApiError(400, "Bank payment requires a valid bank_id");
  }

  if (data.payment_type === "cash" && (data as any)?.bank_id) {
    throw new ApiError(400, "Cash payment should not include bank_id");
  }

  const result = await ExpenseService.createExpense(data);

  sendResponse(res, {
    status_code: httpStatus.CREATED,
    success: true,
    message: "Expense created successfully",
    data: result,
  });
});

// Get All Expenses
const getAllExpenses = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, [
    "expense_date",
    "expense_product_name",
    "category_id",
    "payment_method",
    "expense_item_type",
    "expense_title",
    "searchTerm",
    "expense_category_id",
    "expense_item_id",
  ]);

  const paginationOptions = pick(req.query, paginationFields);

  const result = await ExpenseService.getAllExpenses(
    filters,
    paginationOptions
  );

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Expenses fetched successfully",
    meta: result.meta,
    data: result.data,
  });
});
// Get All Expenses
const getAllSupplierPaymentExpenses = catchAsync(
  async (req: Request, res: Response) => {
    const supplier_id = req.params.supplier_id;
    if (!supplier_id) {
      throw new ApiError(httpStatus.NOT_FOUND, "Supplier id required");
    }
    const filters = pick(req.query, [
      "payment_method",
      "searchTerm",
      "expense_category_id",
      "dateRange",
    ]);

    const paginationOptions = pick(req.query, paginationFields);

    const result = await ExpenseService.getAllSupplierPaymentExpenses(
      supplier_id,
      filters,
      paginationOptions
    );

    sendResponse(res, {
      status_code: httpStatus.OK,
      success: true,
      message: "Expenses fetched successfully",
      meta: result.meta,
      data: result.data,
    });
  }
);

// Get Single Expense
const getSingleExpense = catchAsync(async (req: Request, res: Response) => {
  const result = await ExpenseService.getSingleExpense(req.params.id);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Expense fetched successfully",
    data: result,
  });
});

// Update Expense
const updateExpense = catchAsync(async (req: Request, res: Response) => {
  const data = {
    ...(req.body.expense_title && { expense_title: req.body.expense_title }),
    ...(req.body.expense_amount && { expense_amount: req.body.expense_amount }),
    ...(req.body.expense_note && { expense_note: req.body.expense_note }),
    // ...(req.body.damage_goods_quantity && {
    //   damage_goods_quantity: req.body.damage_goods_quantity,
    // }),
    /* 
    #Note: damage_goods_quantity cannot be change
    
    */
  };
  const result = await ExpenseService.updateExpense(req.params.id, data);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Expense updated successfully",
    data: result,
  });
});

// Delete Expense
const deleteExpense = catchAsync(async (req: Request, res: Response) => {
  await ExpenseService.deleteExpense(req.params.id);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Expense deleted successfully",
    data: "",
  });
});

const createDamageGoods = catchAsync(async (req: Request, res: Response) => {
  const data = req.body;
  data.created_by = "693a4a34aee5238735f4d235";

  if (data.payment_method !== "bank" && data.payment_method !== "cash") {
    throw new ApiError(
      400,
      "Invalid payment method — must be 'cash' or 'bank'"
    );
  }

  if (!data.expense_amount || data.expense_amount <= 0) {
    throw new ApiError(400, "Expense amount must be positive");
  }

  if (data.expense_date) {
    const dateValue = new Date(data.expense_date);
    if (isNaN(dateValue.getTime())) {
      throw new ApiError(400, "Invalid expense date format");
    }
    data.expense_date = dateValue;
  }

  const result = await ExpenseService.damageGoodsExpense(data);

  sendResponse(res, {
    status_code: httpStatus.CREATED,
    success: true,
    message: "Damage goods entry recorded successfully",
    data: result,
  });
});

const createCustomerPayment = catchAsync(async (req: Request, res: Response) => {
  let voucherFile;
  let voucherFile_key;

  if (req.files && "expense_voucher" in req.files) {
    const expense_voucher = req.files["expense_voucher"][0];
    const uploadResult = await FileUploadHelper.uploadToSpaces(expense_voucher);

    voucherFile = uploadResult?.Location;
    voucherFile_key = uploadResult?.Key;
  }

  const data: ICustomerPaymentPayload = JSON.parse(req.body.data);
  if (voucherFile && voucherFile_key) {
    data.expense_voucher = {
      key: voucherFile_key,
      location: voucherFile,
    };
  }

  data.created_by = "692846662edfd869eb6985da";

  if (data.payment_method !== "bank" && data.payment_method !== "cash") {
    throw new ApiError(
      400,
      "Invalid payment method — must be 'cash' or 'bank'"
    );
  }

  if (data.payment_method === "bank" && !data.bank_id) {
    throw new ApiError(400, "Bank payment requires a valid bank_id");
  }

  if (!data.expense_amount || data.expense_amount < 0) {
    throw new ApiError(400, "Expense Amount Must Be positive");
  }
  const result = await ExpenseService.customerPayment(data);

  sendResponse(res, {
    status_code: httpStatus.CREATED,
    success: true,
    message: "Customer entry recorded successfully",
    data: result,
  });
});

export const ExpenseController = {
  createExpense,
  getAllExpenses,
  getSingleExpense,
  updateExpense,
  deleteExpense,
  supplierPayment,
  getAllSupplierPaymentExpenses,
  generalExpense,
  createDamageGoods,
  createCustomerPayment,
};
