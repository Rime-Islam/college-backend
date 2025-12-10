
import httpStatus from "http-status";
import ApiError from "../../../../errors/ApiError";
import { IPurchaseItem } from "../ManufacturePurchase/manufacturePurchase.interface";
import { Purchase } from "../ManufacturePurchase/manufacturePurchase.model";
import {
  IReturnMaterialsPayload,
  IReturnMaterialsFilterOptions,
  IReturnMaterialsUpdatePayload,
} from "./returnMaterial.interface";
import { ReturnMaterials, ReturnMaterialsItems } from "./returnMetarial.model";
import mongoose, { SortOrder } from "mongoose";
import { Material } from "../material/material.model";
import { SupplierModel } from "../../supplier/supplier.model";

const createReturnMaterial = async (data: IReturnMaterialsPayload) => {

  for (const item of data.return_materials) {
    const purchase = await Purchase.findById(item.return_purchase_id);

    if (!purchase) {
      throw new ApiError(
        httpStatus.NOT_FOUND,
        `Purchase with ID ${item.return_purchase_id} not found`
      );
    }

    const purchaseItem = purchase.purchase_items.find(
      (pi: IPurchaseItem) =>
        pi.material_id.toString() === item.material_id.toString()
    );

    if (!purchaseItem) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        `Material ${item.material_id} not found in purchase ${item.return_purchase_id}`
      );
    }

    if (purchaseItem.remaining_quantity < item.return_quantity) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        `Insufficient quantity to return. Available: ${purchaseItem.remaining_quantity}, Requested: ${item.return_quantity}`
      );
    }
  }

  const createdReturnItems = await ReturnMaterialsItems.insertMany(
    data.return_materials.map((item) => ({
      material_id: item.material_id,
      return_quantity: item.return_quantity,
      return_price: item.return_price,
      return_purchase_id: item.return_purchase_id,
    }))
  );

  const returnItemIds = createdReturnItems.map((item) => item._id);

  const returnMaterialDoc = {
    supplier_id: data.supplier_id,
    return_note: data.return_note || "",
    return_status: data.return_status || "pending",
    return_materials: returnItemIds,
  };

  const savedReturn = await ReturnMaterials.create(returnMaterialDoc);

  const purchaseUpdates = new Map<
    string,
    Map<string, { quantity: number; returnIds: any[] }>
  >();

  for (const returnItem of createdReturnItems) {
    const purchaseId = returnItem.return_purchase_id.toString();
    const materialId = returnItem.material_id.toString();

    if (!purchaseUpdates.has(purchaseId)) {
      purchaseUpdates.set(purchaseId, new Map());
    }

    const materialMap = purchaseUpdates.get(purchaseId)!;
    const current = materialMap.get(materialId) || {
      quantity: 0,
      returnIds: [],
    };

    materialMap.set(materialId, {
      quantity: current.quantity + returnItem.return_quantity,
      returnIds: [...current.returnIds, savedReturn._id],
    });
  }

  for (const [purchaseId, materialQuantities] of purchaseUpdates) {
    const purchase = await Purchase.findById(purchaseId);

    if (!purchase) {
      throw new ApiError(
        httpStatus.NOT_FOUND,
        `Purchase with ID ${purchaseId} not found`
      );
    }

    purchase.purchase_items.forEach((item: IPurchaseItem) => {
      const materialId = item.material_id.toString();

      if (materialQuantities.has(materialId)) {
        const { quantity: returnQty, returnIds } =
          materialQuantities.get(materialId)!;

        if (!item.return_ids) {
          item.return_ids = {
            return_id: [],
            return_quantity: 0,
          };
        }

        item.return_ids.return_id.push(...returnIds);
        item.return_ids.return_quantity += returnQty;
        
        if (data.return_status === "completed") {
          item.remaining_quantity -= returnQty;
        }
      }
    });

    if (!purchase.purchase_return) {
      purchase.purchase_return = [];
    }

    if (!purchase.purchase_return.includes(savedReturn._id)) {
      purchase.purchase_return.push(savedReturn._id);
    }

    await purchase.save();
  }

  if (data.return_status === "completed") {
    let totalReturnAmount = 0;

    for (const returnItem of createdReturnItems) {
      const materialId = returnItem.material_id;
      const returnQty = returnItem.return_quantity;
      const returnPrice = returnItem.return_price;

      await Material.findByIdAndUpdate(
        materialId,
        { $inc: { material_quantity: -returnQty } }
      );

      totalReturnAmount += returnQty * returnPrice;
    }

    await SupplierModel.findByIdAndUpdate(
      data.supplier_id,
      { $inc: { account_balance: totalReturnAmount } }
    );
  }

  // const populatedReturn = await ReturnMaterials.findById(savedReturn._id)
  //   .populate({
  //     path: "supplier_id",
  //     select: "supplier_name supplier_phone",
  //   })
  //   .populate({
  //     path: "return_materials",
  //     populate: {
  //       path: "material_id",
  //       select: "material_name material_id",
  //     },
  //   });

  return ;
};

const getAllReturnMaterials = async (
  filters: IReturnMaterialsFilterOptions,
  paginationOptions: {
    page?: number;
    limit?: number;
    sortBy?: string;
    sortOrder?: SortOrder;
  }
) => {
  const { searchTerm, supplier_id, return_status, startDate, endDate } =
    filters;
  const {
    page = 1,
    limit = 10,
    sortBy = "createdAt",
    sortOrder = -1,
  } = paginationOptions;

  const query: any = {};

  if (supplier_id) {
    query.supplier_id = supplier_id;
  }

  if (return_status) {
    query.return_status = return_status;
  }

  if (startDate || endDate) {
    query.createdAt = {};
    if (startDate) {
      query.createdAt.$gte = new Date(startDate);
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      query.createdAt.$lte = end;
    }
  }

  if (searchTerm) {
    query.return_note = { $regex: searchTerm, $options: "i" };
  }

  const skip = (page - 1) * limit;

  const result = await ReturnMaterials.find(query)
    .populate({
      path: "supplier_id",
      select: "supplier_name supplier_phone supplier_address",
    })
    .populate({
      path: "return_materials",
      select: "material_id return_purchase_id return_quantity return_price",
      populate: [
        {
          path: "material_id",
          select: "material_name material_code material_unit",
        },
        {
          path: "return_purchase_id",
          select: "purchase_invoice_number purchase_date purchase_total",
        },
      ],
    })
    .select("supplier_id return_note return_status return_materials createdAt updatedAt")
    .sort({ [sortBy]: sortOrder })
    .skip(skip)
    .limit(limit)
    .lean();

  const total = await ReturnMaterials.countDocuments(query);

  return {
    meta: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
    data: result,
  };
};
const getSingleReturnMaterial = async (id: string) => {
  const result = await ReturnMaterials.findById(id)
    .populate({
      path: "supplier_id",
      select: "supplier_name supplier_phone supplier_address account_balance",
    })
    .populate({
      path: "return_materials",
      populate: [
        {
          path: "material_id",
          select: "material_name material_code material_unit",
        },
        {
          path: "return_purchase_id",
          select: "purchase_invoice_number purchase_date purchase_total",
        },
      ],
    });

  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, "Return material not found");
  }

  return result;
};

const updateReturnMaterial = async (
  id: string,
  payload: IReturnMaterialsUpdatePayload
) => {
  const returnMaterial = await ReturnMaterials.findById(id).populate(
    "return_materials"
  );

  if (!returnMaterial) {
    throw new ApiError(httpStatus.NOT_FOUND, "Return material not found");
  }

  if (returnMaterial.return_status === "completed") {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Cannot update completed return material"
    );
  }
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    if (payload.return_status === "completed") {
      const returnMaterialItems = returnMaterial.return_materials as any[];

      if (!returnMaterialItems || returnMaterialItems.length === 0) {
        throw new ApiError(
          httpStatus.NOT_FOUND,
          "Return materials items not found"
        );
      }

      let totalReturnAmount = 0;

      for (const returnItem of returnMaterialItems) {
        const returnQty = returnItem.return_quantity;
        const returnPrice = returnItem.return_price;
        const materialId = returnItem.material_id;
        const purchaseId = returnItem.return_purchase_id;

        totalReturnAmount += returnQty * returnPrice;

        await Purchase.findOneAndUpdate(
          {
            _id: purchaseId,
            "purchase_items.material_id": materialId,
          },
          {
            $inc: {
              "purchase_items.$.remaining_quantity": -returnQty,
            },
          },
          { session }
        );

        await Material.findByIdAndUpdate(
          materialId,
          {
            $inc: {
              material_quantity: -returnQty,
            },
          },
          { session }
        );
      }

      await SupplierModel.findByIdAndUpdate(
        returnMaterial.supplier_id,
        {
          $inc: {
            account_balance: totalReturnAmount,
          },
        },
        { session }
      );
    }

    const result = await ReturnMaterials.findByIdAndUpdate(
      id,
      {
        $set: payload,
      },
      { new: true, runValidators: true, session }
    )
      .populate({
        path: "supplier_id",
        select: "supplier_name supplier_phone supplier_address",
      })
      .populate({
        path: "return_materials",
        populate: [
          {
            path: "material_id",
            select: "material_name material_code",
          },
          {
            path: "return_purchase_id",
            select: "purchase_invoice_number purchase_date",
          },
        ],
      });

    await session.commitTransaction();
    return result;
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

const deleteReturnMaterial = async (id: string) => {
  const returnMaterial = await ReturnMaterials.findById(id).populate(
    "return_materials"
  );

  if (!returnMaterial) {
    throw new ApiError(httpStatus.NOT_FOUND, "Return material not found");
  }

  // Only allow deleting if status is pending
  if (returnMaterial.return_status === "completed") {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "Cannot delete completed return material"
    );
  }

  const returnItem = returnMaterial.return_materials as any;

  // Reverse the purchase updates
  const purchase = await Purchase.findById(returnItem.return_purchase_id);

  if (purchase) {
    const purchaseItem = purchase.purchase_items.find(
      (pi: IPurchaseItem) =>
        pi.material_id.toString() === returnItem.material_id.toString()
    );

    if (purchaseItem) {
      // Restore the remaining quantity
      purchaseItem.remaining_quantity += returnItem.return_quantity;

      // Remove return_id and update return_quantity
      if (purchaseItem.return_ids) {
        purchaseItem.return_ids.return_id =
          purchaseItem.return_ids.return_id.filter(
            (rid) => rid.toString() !== id
          );
        purchaseItem.return_ids.return_quantity -= returnItem.return_quantity;
      }
    }

    if (purchase.purchase_return) {
      purchase.purchase_return = purchase.purchase_return.filter(
        (rid) => rid.toString() !== id
      );
    }

    await purchase.save();
  }

  await ReturnMaterialsItems.findByIdAndDelete(returnMaterial.return_materials);

  await ReturnMaterials.findByIdAndDelete(id);

  return returnMaterial;
};

export const ReturnMaterialService = {
  createReturnMaterial,
  getAllReturnMaterials,
  getSingleReturnMaterial,
  updateReturnMaterial,
  deleteReturnMaterial,
};
