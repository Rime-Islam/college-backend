/* eslint-disable @typescript-eslint/no-explicit-any */
import { HttpStatusCode } from "axios";
import ApiError from "../../../errors/ApiError";
import { ClientSession, Schema } from "mongoose";
import { CashBalanceHistoryModel } from "./cashBalanceHistory/cashBalanceHistory.model";
import { CashBalanceModel } from "./cashBalance/cashBalance.model";
import { BankBalanceModel } from "./bankBalance/bankBalance.model";
import { BankBalanceHistoryModel } from "./bankBalanceHistory/bankBalanceHistory.model";
import { ICashBalance } from "./cashBalance/cashBalance.interface";
import { calculateBalanceType } from "./wallet.utils";
import catchAsync from "../../../shared/catchAsync";
import sendResponse from "../../../shared/sendResponse";
import pick from "../../../shared/pick";
import { paginationFields } from "../../../constants/paginationConst";
import { paginationHelper } from "../../../helpers/paginationHelper";

export type IWalletParams =
  | {
      payment_type: "cash";
      add_remove_balance: number;
      balance_note: string;
      balance_type: "add" | "deduct";
      updated_by: string;
    }
  | {
      payment_type: "bank";
      add_remove_balance: number;
      balance_note: string;
      balance_type: "add" | "deduct";
      bank_id: string;
      updated_by: string | Schema.Types.ObjectId;
    };

const handleWallet = async (params: IWalletParams, session: ClientSession) => {
  try {
    if (params.payment_type === "bank") {
      const bank = await BankBalanceModel.findById(params.bank_id).session(
        session
      );

      if (!bank) {
        throw new ApiError(HttpStatusCode.NotFound, "Bank account not found!");
      }
      if (bank.bank_status !== "active") {
        throw new ApiError(
          400,
          "Bank account is inactive — cannot transfer to cash"
        );
      }

      const previousBalance = bank.bank_balance;

      const newBalance = calculateBalanceType({
        add_remove_balance: params.add_remove_balance,
        balance_type: params.balance_type,
        previousBalance,
      });

      bank.bank_balance = newBalance;
      await bank.save({ session });

      await BankBalanceHistoryModel.create(
        [
          {
            bank_id: bank._id,
            add_remove_balance: params.add_remove_balance,
            balance_type: params.balance_type,
            previous_balance: previousBalance,
            new_balance: newBalance,
            balance_note: params.balance_note,
            updated_by: params.updated_by,
          },
        ],
        { session }
      );

      return {
        previous_balance: previousBalance,
        new_balance: newBalance,
        bank_id: bank._id,
        balance_type: params.balance_type,
        amount: params.add_remove_balance,
      };
    }

    let cashWallet = await CashBalanceModel.findOne().session(session);

    if (!cashWallet) {
      cashWallet = await CashBalanceModel.create(
        [
          {
            cash_balance: addEventListener,
            created_by: params.updated_by,
            updated_by: params.updated_by,
          },
        ],
        { session }
      ).then((res) => res[0]);
    }

    // Now TS knows cashWallet is not null
    const previousBalance = (cashWallet as ICashBalance).cash_balance;

    const changeAmount =
      params.balance_type === "add"
        ? params.add_remove_balance
        : params.add_remove_balance * -1;

    const newBalance = previousBalance + changeAmount;

    (cashWallet as ICashBalance).cash_balance = newBalance;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    await (cashWallet as any).save({ session });

    // 🧾 cash history create
    await CashBalanceHistoryModel.create(
      [
        {
          add_remove_balance: params.add_remove_balance,
          balance_note: params.balance_note,
          balance_type: params.balance_type,
          previous_balance: previousBalance,
          updated_by: params.updated_by,
        },
      ],
      { session }
    );

    return {
      payment_type: params.payment_type,
      balance_type: params.balance_type,
      amount: params.add_remove_balance,
    };
  } catch (error) {
    if (session) {
      await session.abortTransaction();
      session.endSession();
    }
    console.log(error);
    throw new ApiError(
      HttpStatusCode.NotAcceptable,
      typeof error === "string" ? error : "Payment Error in Wallet Service"
    );
  }
};
export const getWalletAllHistory = catchAsync(async (req, res) => {
  const filters: any = pick(req.query, [
    "balance_type",
    "searchTerm",
    "startDate",
    "endDate",
  ]);

  const paginationOptions = paginationHelper.calculatePagination(
    pick(req.query, paginationFields)
  );

  const { page, limit, skip } = paginationOptions;

  const dateFilter: any = {};

  if (filters.startDate) {
    dateFilter.$gte = new Date(filters.startDate);
  }
  if (filters.endDate) {
    dateFilter.$lte = new Date(new Date(filters.endDate).setHours(23, 59, 59));
  }

  const cashQuery: any = {};

  if (filters.balance_type) {
    cashQuery.balance_type = filters.balance_type;
  }

  if (filters.searchTerm) {
    const regex = new RegExp(filters.searchTerm, "i");
    cashQuery.$or = [{ balance_note: regex }];
  }

  if (filters.startDate || filters.endDate) {
    cashQuery.createdAt = dateFilter;
  }

  const bankQuery: any = {};

  if (filters.balance_type) {
    bankQuery.balance_type = filters.balance_type;
  }

  if (filters.searchTerm) {
    const regex = new RegExp(filters.searchTerm, "i");
    bankQuery.$or = [
      { balance_note: regex },
      { "bank_id.account_name": regex },
      { "bank_id.bank_name": regex },
    ];
  }

  if (filters?.startDate || filters.endDate) {
    bankQuery.createdAt = dateFilter;
  }

  const cashHistory = await CashBalanceHistoryModel.find(cashQuery)
    .populate("updated_by", "user_name")
    .lean();

  const bankHistory = await BankBalanceHistoryModel.find(bankQuery)
    .populate("bank_id", "bank_name account_name bank_status")
    .populate("updated_by", "user_name")
    .lean();

  const merged = [
    ...cashHistory.map((x) => ({ ...x, Wallet_type: "cash" })),
    ...bankHistory.map((x) => ({ ...x, Wallet_type: "bank" })),
  ];

  merged.sort((a, b) => {
    const dateA = new Date(a?.createdAt ?? 0).getTime();
    const dateB = new Date(b?.createdAt ?? 0).getTime();
    return dateB - dateA;
  });

  const total = merged.length;
  const paginatedData = merged.slice(skip, skip + limit);

  return sendResponse(res, {
    status_code: 200,
    success: true,
    message: "Wallet history merged successfully",
    data: paginatedData,
    meta: {
      total,
      page,
      limit,
    },
  });
});

export default handleWallet;
