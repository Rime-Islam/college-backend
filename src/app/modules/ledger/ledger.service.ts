import { SortOrder } from "mongoose";
import ApiError from "../../../errors/ApiError";
import { paginationHelper } from "../../../helpers/paginationHelper";
import { IPaginationOptions } from "../../../interfaces/paginationType";
import { Ledger } from "./ledger.model";
import httpStatus from "http-status";

interface ILedgerFilter {
  ledger_category?: string;
  payment_by?: string;
  search_term?: string;
}

const getAllLedgers = async (
  filters: ILedgerFilter,
  paginationOptions: IPaginationOptions
) => {
  const { search_term, ...filterData } = filters;

  const searchFields = ["ledger_title", "ledger_notes"];
  const andConditions  = [];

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

  const whereCondition = andConditions.length > 0 ? { $and: andConditions } : {};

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
