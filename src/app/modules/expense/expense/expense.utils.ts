import { Types } from "mongoose"; 
import httpStatus from "http-status";
import ApiError from "../../../../errors/ApiError";
export const DAMAGE_TITLE = "damage goods";

export const validateDamageExpense = (body: any, categoryName: string) => {

  if (categoryName.trim().toLowerCase() === DAMAGE_TITLE) {
    if (typeof body.damage_goods_quantity !== "number") {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "damage_goods_quantity must be a number"
      );
    }

    if (!Types.ObjectId.isValid(body.expense_stock_id)) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        "expense_stock_id must be a valid ObjectId"
      );
    }
    return DAMAGE_TITLE
  }
};
