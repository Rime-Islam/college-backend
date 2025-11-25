import httpStatus from "http-status";
import ApiError from "../../../../errors/ApiError";
import { ICashBalance } from "./cashBalance.interface";
import { CashBalanceModel } from "./cashBalance.model";

// Get Cash Balance (single document)
const getCashBalance = async () => {
  const cashBalance = await CashBalanceModel.findOne({},{"__v":0});

  if (!cashBalance) {
    throw new ApiError(httpStatus.NOT_FOUND, "Cash balance not found");
  }

  return cashBalance;
};

// Create Cash Balance (cannot include balance)
const createCashBalance = async (data: ICashBalance) => {
  const existing = await CashBalanceModel.findOne();

  if (existing) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Cash balance already exists! Use /balance instead."
    );
  }

  // Prevent setting balance inside create
  if (data.cash_balance !== undefined) {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    delete (data as any).cash_balance;
  }

  const created = await CashBalanceModel.create({
    cash_balance: 0, // always starts at zero
  });

  return created;
};

// Update fields EXCEPT balance
// const updateCashBalance = async (payload: Partial<ICashBalance>) => {
//   const existing = await CashBalanceModel.findOne();

//   if (!existing) {
//     throw new ApiError(httpStatus.NOT_FOUND, "Cash balance not found");
//   }

//   //  DO NOT update balance here
//   if (payload.cashBalance !== undefined) {
//     delete payload.cashBalance;
//   }

//   const updated = await CashBalanceModel.findByIdAndUpdate(
//     existing._id,
//     { $set: payload },
//     { new: true, runValidators: true }
//   );

//   return updated;
// };

// Change balance (only allowed route)
const changeBalance = async (balance: number) => {
  const existing = await CashBalanceModel.findOne({},{"__v":0});

  if (!existing) {
    throw new ApiError(httpStatus.NOT_FOUND, "Cash balance not found");
  }

  existing.cash_balance = balance;
  await existing.save();

  return existing;
};

export const CashBalanceService = {
  getCashBalance,
  createCashBalance,
  // updateCashBalance,
  changeBalance,
};
