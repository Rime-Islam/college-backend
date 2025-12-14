import httpStatus from "http-status";
import ApiError from "../../../../errors/ApiError";
import {
  ICustomerPaymentPayload,
  IDamageGoodsPayload,
  IExpensePayload,
  IExpensePayloadGeneral,
  IExpensePayloadSupplier,
  IExpenseUpdatePayload,
  TExpenseFilters,
} from "./expense.interface";
import { Expense } from "./expense.model";
import mongoose, { ClientSession, SortOrder, Types } from "mongoose";
import { ExpenseCategory } from "../expenseCategory/expenseCategory.model";

import { IPaginationOptions } from "../../../../interfaces/paginationType";
import { paginationHelper } from "../../../../helpers/paginationHelper";
import ExpenseUtils from "./expense.utils";

import { SupplierModel } from "../../supplier/supplier.model";
import { BankBalanceModel } from "../../wallet/bankBalance/bankBalance.model";
import handleWallet from "../../wallet/wallet.service";
import { publishLedger } from "../../ledger/ledger.service";
import { Product } from "../../products/product/product.model";
import { ProductProduction } from "../../products/productProduction/productProduction.model";
import { CustomerModel } from "../../customer/customer.model";

// ok

export const supplierPayment = async (payload: IExpensePayloadSupplier) => {
  const session = await mongoose.startSession();
  // if (!payload.expense_category_id)
  //   throw new ApiError(400, "Expense category required");
  try {
    session.startTransaction();

    const {
      expense_amount,
      expense_supplier_id,
      expense_date,
      bank_id,
      payment_method = "cash",
      // expense_category_id,
      expense_note,
      created_by = "692846662edfd869eb6985da",
    } = payload;

    if (!expense_supplier_id)
      throw new ApiError(400, "Supplier ID is required");

    const supplier = await SupplierModel.findById(expense_supplier_id).session(
      session
    );
    if (!supplier) throw new ApiError(404, "Supplier not found");
    if (supplier.supplier_status !== "active")
      throw new ApiError(404, "Supplier is not active ");

    if (!Number(expense_amount) || Number(expense_amount) <= 0)
      throw new ApiError(400, "Expense amount must be positive");

    // const category = await ExpenseCategory.findById(
    //   expense_category_id
    // ).session(session);
    // if (!category) throw new ApiError(404, "Expense Category not found");

    // const finalTitle = category.expense_category_name;
    const finalTitle = "Supplier Expenses";

    const finalDate = expense_date ? new Date(expense_date) : new Date();

    // BANK VALIDATION
    if (payment_method === "bank") {
      if (!bank_id)
        throw new ApiError(400, "bank_id required for bank payment");

      const bank = await BankBalanceModel.findById(bank_id).session(session);
      if (!bank) throw new ApiError(404, "Bank not found");

      if (bank.bank_balance < Number(expense_amount))
        throw new ApiError(400, "Insufficient bank balance");
    }

    const supplierPrevious = Number(supplier.account_balance || 0);
    const supplierNew = supplierPrevious + Number(expense_amount);
    supplier.account_balance = supplierNew;
    await supplier.save({ session });

    const [expense] = await Expense.create(
      [
        {
          expense_amount: Number(expense_amount),
          expense_date: finalDate,
          expense_note,
          // expense_category_id,
          expense_title: finalTitle,
          expense_supplier_id,
          payment_method,
          bank_id: payment_method === "bank" ? bank_id : undefined,
          created_by,
          expense_voucher: payload.expense_voucher,
        },
      ],
      { session }
    );

    await handleWallet(
      payment_method === "bank"
        ? {
            payment_type: "bank",
            bank_id: bank_id!,
            add_remove_balance: Number(expense_amount),
            balance_note: finalTitle,
            balance_type: "deduct",
            updated_by: created_by,
          }
        : {
            payment_type: "cash",
            add_remove_balance: Number(expense_amount),
            balance_note: finalTitle,
            balance_type: "deduct",
            updated_by: created_by,
          },
      session
    );

    await publishLedger(
      {
        ledger_title: finalTitle,
        ledger_debit: Number(expense_amount),
        created_by,
      },
      session
    );

    await session.commitTransaction();

    return {
      success: true,
      message: "Supplier payment processed",
      data: expense,
      supplier_balance: supplierNew,
    };
  } catch (err) {
    if (session.inTransaction()) await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
};

export const generalExpense = async (payload: IExpensePayloadGeneral) => {
  if (!payload.expense_category_id)
    throw new ApiError(400, "Expense category required");

  const session = await mongoose.startSession();
  try {
    session.startTransaction();

    const {
      expense_amount,
      expense_date,
      bank_id,
      payment_method,
      expense_category_id,
      expense_note,
      created_by = "692846662edfd869eb6985da",
    } = payload;

    if (!Number(expense_amount) || Number(expense_amount) <= 0)
      throw new ApiError(400, "Expense amount must be positive");

    const category = await ExpenseCategory.findById(
      expense_category_id
    ).session(session);
    if (!category) throw new ApiError(404, "Expense Category not found");

    const finalTitle = category.expense_category_name;

    const finalDate = expense_date ? new Date(expense_date) : new Date();

    // BANK VALIDATION
    if (payment_method === "bank") {
      if (!bank_id)
        throw new ApiError(400, "bank_id required for bank payment");

      const bank = await BankBalanceModel.findById(bank_id).session(session);
      if (!bank) throw new ApiError(404, "Bank not found");

      if (bank.bank_balance < Number(expense_amount))
        throw new ApiError(400, "Insufficient bank balance");
    }
    const [expense] = await Expense.create(
      [
        {
          expense_amount: Number(expense_amount),
          expense_date: finalDate,
          expense_note,
          expense_category_id,
          expense_title: finalTitle,
          payment_method,
          bank_id: payment_method === "bank" ? bank_id : undefined,
          created_by,
          expense_voucher: payload.expense_voucher,
        },
      ],
      { session }
    );

    await handleWallet(
      payment_method === "bank"
        ? {
            payment_type: "bank",
            bank_id: bank_id!,
            add_remove_balance: Number(expense_amount),
            balance_note: finalTitle,
            balance_type: "deduct",
            updated_by: created_by,
          }
        : {
            payment_type: "cash",
            add_remove_balance: Number(expense_amount),
            balance_note: finalTitle,
            balance_type: "deduct",
            updated_by: created_by,
          },
      session
    );

    await publishLedger(
      {
        ledger_title: finalTitle,
        ledger_debit: Number(expense_amount),
        created_by,
      },
      session
    );

    await session.commitTransaction();

    return {
      success: true,
      message: "Supplier payment processed",
      data: expense,
    };
  } catch (err) {
    if (session.inTransaction()) await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
};

export const getAllExpenses = async (
  filters: TExpenseFilters,
  paginationOptions: IPaginationOptions
) => {
  const { page, limit, skip, sort_by, sort_order } =
    paginationHelper.calculatePagination(paginationOptions);

  const andConditions: any[] = [];

  const searchableFields: string[] = [
    "expense_title",
    "expense_note",
    "payment_method",
    "expense_category_id",
    "expense_supplier_id",
    "expense_customer_id",
    "bank_id",
  ];

  if (filters.searchTerm) {
    const searchTerm = filters.searchTerm;

    andConditions.push({
      $or: searchableFields.map((field) => ({
        [field]: {
          $regex: searchTerm,
          $options: "i",
        },
      })),
    });
  }

  if (filters.expense_title) {
    andConditions.push({
      expense_title: {
        $regex: filters.expense_title,
        $options: "i",
      },
    });
  }

  if (filters.expense_category_id) {
    andConditions.push({
      expense_category_id: filters.expense_category_id,
    });
  }

  if (filters.expense_supplier_id) {
    andConditions.push({
      expense_supplier_id: filters.expense_supplier_id,
    });
  }

  if (filters.expense_customer_id) {
    andConditions.push({
      expense_customer_id: filters.expense_customer_id,
    });
  }

  if (filters.payment_method) {
    andConditions.push({
      payment_method: filters.payment_method,
    });
  }

  if (filters.bank_id) {
    andConditions.push({
      bank_id: filters.bank_id,
    });
  }

  if (filters.expense_date) {
    andConditions.push({
      expense_date: filters.expense_date,
    });
  }

  const whereCondition =
    andConditions.length > 0 ? { $and: andConditions } : {};

  const sortConditions: { [key: string]: SortOrder } = {};

  if (sort_by && sort_order) sortConditions[sort_by] = sort_order;
  else sortConditions["createdAt"] = -1;

  const data = await Expense.find(whereCondition, { __v: 0, updatedAt: 0 })

    .populate("expense_category_id", "-__v -createdAt -updatedAt")
    .populate("expense_supplier_id", "supplier_name phone balance")
    .populate("expense_customer_id", "customer_name phone email")
    .populate("expense_product_id", "product_name product_sku")
    .populate("expense_product_production_id", "production_code")

    .populate("expense_material_id", "material_name material_unit")
    .populate("expense_material_purchase_id", "invoice_no quantity rate")

    .populate("bank_id", "bank_name account_number")
    .populate("created_by", "user_name email")
    .sort(sortConditions)
    .skip(skip)
    .limit(limit);

  const total = await Expense.countDocuments(whereCondition);

  return {
    meta: {
      page,
      limit,
      total,
    },
    data,
  };
};

export const getAllSupplierPaymentExpenses = async (
  id: string,
  filters: TExpenseFilters,
  paginationOptions: IPaginationOptions
) => {
  const { page, limit, skip, sort_by, sort_order } =
    paginationHelper.calculatePagination(paginationOptions);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const andConditions: any[] = [];

  if (filters.searchTerm) {
    const searchTerm = filters.searchTerm;

    andConditions.push({
      $or: [
        { expense_title: { $regex: searchTerm, $options: "i" } },
        { expense_note: { $regex: searchTerm, $options: "i" } },
        { payment_method: { $regex: searchTerm, $options: "i" } },
      ],
    });
  }

  if (
    (filters.payment_method && filters?.payment_method === "cash") ||
    filters?.payment_method === "bank"
  ) {
    andConditions.push({ payment_method: filters.payment_method });
  }

  if (filters.expense_category_id) {
    andConditions.push({ expense_category_id: filters.expense_category_id });
  }

  if (filters.bank_id) {
    andConditions.push({ bank_id: filters.bank_id });
  }

  if (filters.dateRange && filters.dateRange !== "all") {
    let start: Date | null = null;
    let end: Date | null = null;

    const now = new Date();

    if (filters.dateRange === "today") {
      start = new Date(now.setHours(0, 0, 0, 0));
      end = new Date(now.setHours(23, 59, 59, 999));
    }

    if (filters.dateRange === "week") {
      const day = now.getDay();
      start = new Date(now);
      start.setDate(now.getDate() - day);
      start.setHours(0, 0, 0, 0);

      end = new Date(start);
      end.setDate(start.getDate() + 6);
      end.setHours(23, 59, 59, 999);
    }

    if (filters.dateRange === "month") {
      start = new Date(now.getFullYear(), now.getMonth(), 1);
      end = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);
    }

    if (start && end) {
      andConditions.push({
        expense_date: { $gte: start, $lte: end },
      });
    }
  }
  const whereCondition =
    andConditions.length > 0 ? { $and: andConditions } : {};

  const sortConditions: Record<string, SortOrder> = {};
  sortConditions[sort_by || "createdAt"] = sort_order || -1;

  const data = await Expense.find(
    { expense_supplier_id: id, ...whereCondition },
    {
      expense_title: 1,
      expense_amount: 1,
      expense_date: 1,
      payment_method: 1,
      expense_note: 1,
      expense_voucher: 1,
      bank_id: 1,
      created_by: 1,
    }
  )
    .populate("bank_id", "bank_name account_number")
    .populate("expense_supplier_id", "supplier_name phone balance")
    .populate("created_by", "user_name email")
    .sort(sortConditions)
    .skip(skip)
    .limit(limit);

  const total = await Expense.countDocuments({
    expense_supplier_id: id,
    ...whereCondition,
  });

  const totalsAgg = await Expense.aggregate([
    {
      $match: {
        expense_supplier_id: new Types.ObjectId(id),
        ...whereCondition,
      },
    },
    {
      $group: {
        _id: null,
        totalAmount: { $sum: "$expense_amount" },
        cash: {
          $sum: {
            $cond: [{ $eq: ["$payment_method", "cash"] }, "$expense_amount", 0],
          },
        },
        bank: {
          $sum: {
            $cond: [{ $eq: ["$payment_method", "bank"] }, "$expense_amount", 0],
          },
        },
      },
    },
  ]);

  const totalAmount = totalsAgg?.[0]?.totalAmount || 0;
  const totalCash = totalsAgg?.[0]?.cash || 0;
  const totalBank = totalsAgg?.[0]?.bank || 0;

  const startOfMonth = new Date();
  startOfMonth.setDate(1);
  startOfMonth.setHours(0, 0, 0, 0);

  const endOfMonth = new Date();
  endOfMonth.setMonth(endOfMonth.getMonth() + 1);
  endOfMonth.setDate(0);
  endOfMonth.setHours(23, 59, 59);

  const monthAgg = await Expense.aggregate([
    {
      $match: {
        expense_supplier_id: new Types.ObjectId(id),
        expense_date: { $gte: startOfMonth, $lte: endOfMonth },
      },
    },
    {
      $group: { _id: null, totalThisMonth: { $sum: "$expense_amount" } },
    },
  ]);

  const totalThisMonth = monthAgg?.[0]?.totalThisMonth || 0;

  return {
    meta: {
      page,
      limit,
      total,
      totalAmount,
      totalThisMonth,
      totalPayment: {
        cash: totalCash,
        bank: totalBank,
      },
    },
    data,
  };
};

const getSingleExpense = async (id: string) => {
  const result = await Expense.findById(id).populate("expense_category_id");

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, "Expense not found!");
  }

  return result;
};

const updateExpense = async (
  id: string,
  payload: Partial<IExpenseUpdatePayload>
) => {
  const expense = await Expense.findById(id).populate("expense_item_id");
  if (!expense) {
    throw new ApiError(httpStatus.NOT_FOUND, "Expense not found!");
  }
  const updated = await Expense.findByIdAndUpdate(expense._id, {
    ...payload,
  }).populate("expense_item_id");

  if (!updated) {
    throw new ApiError(httpStatus.NOT_FOUND, "Expense Update failed!");
  }

  return updated;
};

const deleteExpense = async (id: string) => {
  const deleted = await Expense.findByIdAndDelete(id);

  if (!deleted) {
    throw new ApiError(httpStatus.NOT_FOUND, "Expense not found!");
  }

  return deleted;
};
// not ok

const handleDamageExpense = async (
  payload: IExpensePayload,
  session: ClientSession
) => {
  if (!payload.expense_item_type)
    throw new ApiError(400, "expense_item_type is required for damage goods");

  if (!payload.expense_item_id)
    throw new ApiError(400, "expense_item_id is required for damage goods");

  if (!Types.ObjectId.isValid(payload.expense_item_id as Types.ObjectId))
    throw new ApiError(400, "expense_item_id must be a valid ObjectId");

  const damageQty = ExpenseUtils.validateDamageQty(
    payload.damage_goods_quantity
  );

  if (payload.expense_item_type === "stock") {
    return ExpenseUtils.handleStockDamage(payload, damageQty, session);
  }

  if (payload.expense_item_type === "purchase") {
    return ExpenseUtils.handleMaterialDamage(payload, damageQty, session);
  }

  throw new ApiError(
    400,
    "expense_item_type must be either 'stock' or 'purchase'"
  );
};

const damageGoodsExpense = async (payload: IDamageGoodsPayload) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const {
      expense_amount,
      expense_date,
      expense_note,
      expense_title,
      expense_product_id,
      expense_product_quantity,
      expense_product_production_id,
      bank_id,
      payment_method = "cash",
      created_by,
    } = payload;

    if (!expense_product_id) throw new ApiError(400, "Product ID is required");
    if (!expense_product_production_id)
      throw new ApiError(400, "Production batch ID is required");
    if (!expense_product_quantity || expense_product_quantity <= 0)
      throw new ApiError(400, "Product quantity must be positive");

    const product = await Product.findById(expense_product_id).session(session);
    if (!product) throw new ApiError(404, "Product not found");

    const production = await ProductProduction.findById(
      expense_product_production_id
    ).session(session);
    if (!production) throw new ApiError(404, "Production batch not found");
    if (production.product_id.toString() !== expense_product_id.toString())
      throw new ApiError(400, "Production batch does not match the product");

    if (
      !production.remaining_quantity ||
      production.remaining_quantity < expense_product_quantity
    ) {
      throw new ApiError(
        400,
        `Insufficient stock. Available: ${
          production.remaining_quantity || 0
        } units`
      );
    }

    if (!Number(expense_amount) || Number(expense_amount) <= 0)
      throw new ApiError(400, "Expense amount must be positive");

    const maxAmount =
      production.product_buying_price * Number(expense_product_quantity);
    if (Number(expense_amount) > maxAmount)
      throw new ApiError(
        400,
        `Expense amount cannot exceed $${maxAmount.toFixed(2)}`
      );

    let category = await ExpenseCategory.findOne({
      expense_category_name: "Damage Goods",
    }).session(session);

    if (!category) {
      [category] = await ExpenseCategory.create(
        [
          {
            expense_category_name: "Damage Goods",
            expense_category_status: "active",
          },
        ],
        { session }
      );
    }

    const finalDate = expense_date ? new Date(expense_date) : new Date();

    if (payment_method === "bank") {
      if (!bank_id)
        throw new ApiError(400, "bank_id required for bank payment");

      const bank = await BankBalanceModel.findById(bank_id).session(session);
      if (!bank) throw new ApiError(404, "Bank not found");
      if (bank.bank_status !== "active")
        throw new ApiError(400, "Bank account is not active");

      if (bank.bank_balance < Number(expense_amount))
        throw new ApiError(400, "Insufficient bank balance");
    }

    production.remaining_quantity -= Number(expense_product_quantity);
    await production.save({ session });

    const productQuantityBefore = Number(product.product_quantity || 0);
    const productQuantityAfter =
      productQuantityBefore - Number(expense_product_quantity);

    if (productQuantityAfter < 0) {
      throw new ApiError(
        400,
        `Insufficient product stock. Available: ${productQuantityBefore} units`
      );
    }

    product.product_quantity = productQuantityAfter;
    await product.save({ session });

    const [expense] = await Expense.create(
      [
        {
          expense_amount: Number(expense_amount),
          expense_date: finalDate,
          expense_note,
          expense_category_id: category._id,
          expense_title,
          expense_product_id,
          expense_product_quantity: Number(expense_product_quantity),
          expense_product_production_id,
          payment_method,
          bank_id: payment_method === "bank" ? bank_id : undefined,
          created_by,
        },
      ],
      { session }
    );

    await handleWallet(
      payment_method === "bank"
        ? {
            payment_type: "bank",
            bank_id: bank_id!,
            add_remove_balance: Number(expense_amount),
            balance_note: expense_title,
            balance_type: "deduct",
            updated_by: created_by,
          }
        : {
            payment_type: "cash",
            add_remove_balance: Number(expense_amount),
            balance_note: expense_title,
            balance_type: "deduct",
            updated_by: created_by,
          },
      session
    );

    await publishLedger(
      {
        ledger_title: expense_title,
        ledger_debit: Number(expense_amount),
        created_by,
      },
      session
    );

    await session.commitTransaction();

    return {
      success: true,
      message: "Damage goods entry recorded successfully",
      data: expense,
      production_remaining_quantity: production.remaining_quantity,
    };
  } catch (err) {
    if (session.inTransaction()) await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
};

const customerPayment = async (payload: ICustomerPaymentPayload) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const {
      expense_amount,
      expense_customer_id,
      expense_date,
      bank_id,
      payment_method = "cash",
      expense_note,
      expense_title,
      created_by,
      expense_voucher,
    } = payload;

    if (!expense_customer_id) {
      throw new ApiError(400, "Customer ID is required");
    }

    const customer = await CustomerModel.findById(
      expense_customer_id
    ).session(session);

    if (!customer) {
      throw new ApiError(404, "Customer not found");
    }

    if (customer.customer_status !== "active") {
      throw new ApiError(400, "Customer is not active");
    }

    if (!Number(expense_amount) || Number(expense_amount) <= 0) {
      throw new ApiError(400, "Payment amount must be positive");
    }

    const finalTitle = expense_title || "Customer Payment";
    const finalDate = expense_date ? new Date(expense_date) : new Date();

    if (payment_method === "bank") {
      if (!bank_id) {
        throw new ApiError(400, "bank_id required for bank payment");
      }

      const bank = await BankBalanceModel.findById(bank_id).session(session);
      if (!bank) {
        throw new ApiError(404, "Bank not found");
      }

      if (bank.bank_status !== "active") {
        throw new ApiError(400, "Bank account is not active");
      }
    }

    const customerPrevious = Number(customer.customer_balance || 0);
    const customerNew = customerPrevious - Number(expense_amount);

    customer.customer_balance = customerNew;
    await customer.save({ session });

    const [payment] = await Expense.create(
      [
        {
          expense_amount: Number(expense_amount),
          expense_date: finalDate,
          expense_note,
          expense_title: finalTitle,
          expense_customer_id,
          payment_method,
          bank_id: payment_method === "bank" ? bank_id : undefined,
          created_by,
          expense_voucher,
        },
      ],
      { session }
    );

    await handleWallet(
      payment_method === "bank"
        ? {
            payment_type: "bank",
            bank_id: bank_id!,
            add_remove_balance: Number(expense_amount),
            balance_note: finalTitle,
            balance_type: "add",
            updated_by: created_by,
          }
        : {
            payment_type: "cash",
            add_remove_balance: Number(expense_amount),
            balance_note: finalTitle,
            balance_type: "add",
            updated_by: created_by,
          },
      session
    );

    await publishLedger(
      {
        ledger_title: finalTitle,
        ledger_credit: Number(expense_amount),
        created_by,
      },
      session
    );

    await session.commitTransaction();

    return {
      success: true,
      message: "Customer payment processed successfully",
      data: payment,
      customer_balance: customerNew,
    };
  } catch (err) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }
    throw err;
  } finally {
    session.endSession();
  }
};

export const ExpenseService = {
  handleDamageExpense,
  supplierPayment,
  getAllExpenses,
  getSingleExpense,
  updateExpense,
  deleteExpense,
  getAllSupplierPaymentExpenses,
  generalExpense,
  damageGoodsExpense,
  customerPayment,
};
