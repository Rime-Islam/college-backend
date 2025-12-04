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

export type IWalletParams =
  | {
      payment_type: "cash";
      add_remove_balance: number;
      balance_note: string;
      balance_type: "add" | "deduct";
      update_by: string;
    }
  | {
      payment_type: "bank";
      add_remove_balance: number;
      balance_note: string;
      balance_type: "add" | "deduct";
      bank_id: string;
      update_by: string | Schema.Types.ObjectId;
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

      const previousBalance = bank.bank_balance;

      const newBalance = calculateBalanceType({
        add_remove_balance: params.add_remove_balance,
        balance_type: params.balance_type,
        previousBalance,
      });

      bank.bank_balance = newBalance;
      await bank.save({ session });

      // 🧾 bank history create
      await BankBalanceHistoryModel.create(
        [
          {
            bank_id: bank._id,
            add_remove_balance: params.add_remove_balance,
            balance_type: params.balance_type,
            previous_balance: previousBalance,
            new_balance: newBalance,
            balance_note: params.balance_note,
            updated_by: params.update_by,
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
            cash_balance: 0,
            created_by: params.update_by,
            updated_by: params.update_by,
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
          updated_by: params.update_by,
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
  const cashHistory = await CashBalanceHistoryModel.find()
    .populate("updated_by", "user_name")
    .lean();
  const bankHistory = await BankBalanceHistoryModel.find()
    .populate("bank_id", "account_name bank_name")
    .populate("updated_by", "user_name")
    .lean();

  const merged = [
    ...cashHistory.map((x) => ({ ...x, Wallet_type: "cash" })),
    ...bankHistory.map((x) => ({ ...x, Wallet_type: "bank" })),
  ];

  merged.sort(
    (a, b) =>
      new Date(b.createdAt as Date).getTime() -
      new Date(a.createdAt as Date).getTime()
  );

  sendResponse(res, {
    status_code: 200,
    success: true,
    message: "Wallet history merged successfully",
    data: merged,
  });
});

export default handleWallet;
