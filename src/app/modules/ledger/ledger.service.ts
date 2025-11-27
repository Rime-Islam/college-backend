import { ClientSession, SortOrder } from "mongoose";
import ApiError from "../../../errors/ApiError";
import { paginationHelper } from "../../../helpers/paginationHelper";
import { IPaginationOptions } from "../../../interfaces/paginationType";
import { Ledger } from "./ledger.model";
import httpStatus from "http-status";
import { TLedgerPayload } from "./ledger.interface";

interface ILedgerFilter {
  ledger_category?: string;
  payment_by?: string;
  search_term?: string;
}

export const publishLedger = async (
  payload: TLedgerPayload,
  session?: ClientSession
) => {
  if (!payload.ledger_title)
    throw new ApiError(httpStatus.BAD_REQUEST, "Ledger title is required");
  if (!payload.ledger_category)
    throw new ApiError(httpStatus.BAD_REQUEST, "Ledger category is required");

  payload.ledger_credit_amount ??= 0;
  payload.ledger_debit_amount ??= 0;

  if (payload.ledger_credit_amount < 0 || payload.ledger_debit_amount < 0) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Amount cannot be negative");
  }

  // 📌 last ledger for running balance
  const lastLedger = await Ledger.findOne({ created_by: payload.created_by })
    .sort({ createdAt: -1 })
    .session(session ?? null);

  const previousBalance = lastLedger?.ledger_balance ?? 0;

  payload.ledger_balance =
    previousBalance +
    (payload.ledger_credit_amount || 0) -
    (payload.ledger_debit_amount || 0);

  //   MUST BE SESSION BASED
  const [ledger] = await Ledger.create([payload], { session: session ?? null });

  if (!ledger) throw new ApiError(500, "Failed to publish ledger");
  return ledger;
};

const getAllLedgers = async (
  filters: ILedgerFilter,
  paginationOptions: IPaginationOptions
) => {
  const { search_term, ...filterData } = filters;

  const searchFields = ["ledger_title", "ledger_notes"];
  const andConditions = [];

  //  Search Term
  if (search_term) {
    andConditions.push({
      $or: searchFields.map((field) => ({
        [field]: { $regex: search_term, $options: "i" },
      })),
    });
  }

  if (Object.keys(filterData).length) {
    andConditions.push({
      $and: Object.entries(filterData).map(([field, value]) => ({
        [field]: value,
      })),
    });
  }

  const whereCondition =
    andConditions.length > 0 ? { $and: andConditions } : {};

  const { page, limit, skip, sort_by, sort_order } =
    paginationHelper.calculatePagination(paginationOptions);

  const sortConditions: { [key: string]: SortOrder } = {};
  if (sort_by && sort_order) sortConditions[sort_by] = sort_order;

  const data = await Ledger.find(whereCondition)
    .sort({
      ...sortConditions,
      createdAt: -1,
    })
    .skip(skip)
    .limit(limit);

  const total = await Ledger.countDocuments(whereCondition);

  return {
    meta: { page, limit, total },
    data,
  };
};

const getSingleLedger = async (id: string) => {
  const ledger = await Ledger.findById(id);

  if (!ledger) throw new ApiError(httpStatus.NOT_FOUND, "Ledger not found");

  return ledger;
};

const deleteLedger = async (id: string) => {
  const deletedLedger = await Ledger.findByIdAndDelete(id);

  if (!deletedLedger)
    throw new ApiError(httpStatus.NOT_FOUND, "Ledger not found");

  return deletedLedger;
};

export const LedgerService = {
  getAllLedgers,
  getSingleLedger,
  deleteLedger,
};
