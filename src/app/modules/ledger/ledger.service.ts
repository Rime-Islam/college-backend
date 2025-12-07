/* eslint-disable @typescript-eslint/no-explicit-any */
import { ClientSession, SortOrder } from "mongoose";
import ApiError from "../../../errors/ApiError";
import { paginationHelper } from "../../../helpers/paginationHelper";
import { IPaginationOptions } from "../../../interfaces/paginationType";
import httpStatus from "http-status";
import { Ledger } from "./ledger.model";

interface ILedgerFilter {
  ledger_title?: string;
  searchTerm?: string;
}

export const publishLedger = async (
  payload: {
    ledger_title: string;
    ledger_debit?: number | string;
    ledger_credit?: number | string;
  },
  session?: ClientSession
) => {
  // --------- Normalize Payload ---------
  const ledgerData = {
    ledger_title: payload.ledger_title,
    ledger_debit: Number(payload.ledger_debit) || 0,
    ledger_credit: Number(payload.ledger_credit) || 0,
    ledger_balance: 0,
    created_by: "692846662edfd869eb6985da", // note: created_by from authorized user
  };

  // --------- Validations ---------
  if (!ledgerData.ledger_title?.trim())
    throw new ApiError(httpStatus.BAD_REQUEST, "Ledger Title is required");

  if (ledgerData?.ledger_debit < 0 || ledgerData?.ledger_credit < 0)
    throw new ApiError(httpStatus.BAD_REQUEST, "Amount cannot be negative");

  // --------- Get last ledger globally (correct) ---------
  const lastLedger = await Ledger.findOne()
    .sort({ createdAt: -1 })
    .session(session ?? null);

  const previousBalance = lastLedger?.ledger_balance ?? 0;

  // --------- Compute New Ledger Balance ---------
  ledgerData.ledger_balance =
    previousBalance + ledgerData?.ledger_credit - ledgerData?.ledger_debit;

  // --------- Create Ledger Row ---------
  const [ledger] = await Ledger.create([ledgerData], {
    session: session ?? null,
  });

  if (!ledger) throw new ApiError(500, "Failed to publish ledger");

  return ledger;
};

const getAllLedgers = async (
  filters: ILedgerFilter,
  paginationOptions: IPaginationOptions
) => {
  const { searchTerm, ...filterData } = filters;

  const searchFields = ["ledger_title"];
  const andConditions: any[] = [];

  if (searchTerm) {
    andConditions.push({
      $or: searchFields.map((field) => ({
        [field]: { $regex: searchTerm, $options: "i" },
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
    .limit(limit)
    .populate("created_by");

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
  const deleted = await Ledger.findByIdAndDelete(id);

  if (!deleted) throw new ApiError(httpStatus.NOT_FOUND, "Ledger not found");

  return deleted;
};

export const LedgerService = {
  publishLedger,
  getAllLedgers,
  getSingleLedger,
  deleteLedger,
};
