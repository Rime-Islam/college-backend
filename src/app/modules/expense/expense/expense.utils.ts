const DAMAGE_TITLE = "damage goods";

import { ClientSession } from "mongoose";
import ApiError from "../../../../errors/ApiError";
import { Product } from "../../product/product/product.model";
import { Stock } from "../../stock/stock.model";
import { IExpensePayload } from "./expense.interface";
import { ManufacturePurchase } from "../../manufacture/manufacturePurchase/manufacturePurchase.model";
import { IManufactureMaterial } from "../../manufacture/manufactureMaterial/manufactureMaterial.interface";

const handleStockDamage = async (
  payload: IExpensePayload,
  damageQty: number,
  session: ClientSession
) => {
  const item = await Stock.findById(payload.expense_item_id)
    .populate("product_id")
    .session(session);

  if (!item) throw new ApiError(404, "Stoke not found");
  if (item.stock_manage_status !== "completed")
    throw new ApiError(400, "Stoke is not completed. Cannot reduce damage");

  const product = await Product.findById(item.product_id?._id).session(session);
  if (!product) throw new ApiError(404, "Product not found");

  payload.expense_item_name = product.product_name;

  const quantity = Number(product?.product_quantity ?? 0);

  if (quantity < damageQty)
    throw new ApiError(400, "Product quantity not sufficient");

  const newQty = quantity - damageQty;

  if (newQty <= 0) {
    await Product.findByIdAndDelete(product._id).session(session);
    return;  
  }
 
  product.product_quantity = newQty;
  await product.save({ session });
};

const handleMaterialDamage = async (
  payload: IExpensePayload,
  damageQty: number,
  session: ClientSession
) => {
  const material = await ManufacturePurchase.findById(payload.expense_item_id)
    .populate("material_id")
    .session(session);

  if (!material) throw new ApiError(404, "Manufacture Material not found");
  if (!material.material_id) throw new ApiError(404, "Material not found");

  payload.expense_item_name = (
    material.material_id as IManufactureMaterial
  )?.manufacture_material_name;
 
  const qty = Number(material.manufacture_purchase_quantity ?? 0);

  if (qty < damageQty) throw new ApiError(400, "Material quantity not sufficient");

  const newQty = qty - damageQty;
 
  if (newQty <= 0) {
    await ManufacturePurchase.findByIdAndDelete(material._id).session(session);
    return;
  }
 
  material.manufacture_purchase_quantity = newQty;
  await material.save({ session });
};

const validateDamageQty = (qty: number | undefined) => {
  const parsed = Number(qty || 0);
  if (!parsed || parsed <= 0)
    throw new ApiError(400, "damage_goods_quantity must be a positive number");
  return parsed;
};

const ExpenseUtils = {
  handleMaterialDamage,
  handleStockDamage,
  validateDamageQty,
  DAMAGE_TITLE,
};
export default ExpenseUtils;
