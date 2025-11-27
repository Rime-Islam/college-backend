const DAMAGE_TITLE = "Damage goods";

import { ClientSession } from "mongoose";
import ApiError from "../../../../errors/ApiError";
import { Stock } from "../../stock/stock.model";
import { IExpensePayload } from "./expense.interface";
import { ManufacturePurchase } from "../../manufacture/manufacturePurchase/manufacturePurchase.model";
import { IManufactureMaterial } from "../../manufacture/manufactureMaterial/manufactureMaterial.interface";
import { IProduct } from "../../product/product/product.interface";

const handleStockDamage = async (
  payload: IExpensePayload,
  damageQty: number,
  session: ClientSession
) => {

  console.log(payload);
  const stock = await Stock.findById(payload.expense_item_id)
    .populate("product_id")
    .session(session);

  console.log(stock);

  if (!stock) throw new ApiError(404, "Stock not found");
  if (stock.stock_manage_status !== "active")
    throw new ApiError(400, "Stock inactive — damage not allowed");

  const product = stock.product_id as unknown as IProduct;
  if (!product) throw new ApiError(404, "Product not found");

  payload.expense_item_name = product.product_name;

  const availableQty = Number(stock.quantity || 0);

  if (availableQty < damageQty)
    throw new ApiError(400, "Not enough stock for damage");

  const updatedQty = availableQty - damageQty;

  if (updatedQty <= 0) {
    await Stock.findByIdAndDelete(stock._id).session(session);
    return;
  }

  stock.quantity = updatedQty;
  await stock.save({ session });
  return {
    quantity: stock.quantity,
    cost: stock.quantity * stock.product_manufacture_cost,
  };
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

  if (qty < damageQty)
    throw new ApiError(400, "Material quantity not sufficient");

  const newQty = qty - damageQty;

  if (newQty <= 0) {
    await ManufacturePurchase.findByIdAndDelete(material._id).session(session);
    return;
  }

  material.manufacture_purchase_quantity = newQty;
  await material.save({ session });
  return {
    quantity: newQty,
    cost: material.manufacture_purchase_quantity * material.buying_price,
  };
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
