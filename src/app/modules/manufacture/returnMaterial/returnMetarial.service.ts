import httpStatus from "http-status";
import ApiError from "../../../../errors/ApiError";
import { IPurchaseItem } from "../ManufacturePurchase/manufacturePurchase.interface";
import { Purchase } from "../ManufacturePurchase/manufacturePurchase.model";
import {
  IReturnMaterialsPayload,
  IReturnMaterialsFilterOptions,
  IReturnMaterialsUpdatePayload,
} from "./returnMaterial.interface";
import {
  ReturnMaterials,
  ReturnMaterialsItems,
} from "./returnMetarial.model";
import mongoose, { SortOrder, Types } from "mongoose";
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

  const savedReturn = await ReturnMaterials.create({
    supplier_id: data.supplier_id,
    return_note: data.return_note || "",
    return_status: data.return_status || "pending",
    return_materials: returnItemIds,
  });

  const purchaseUpdates = new Map<
    string,
    Map<string, number>
  >();

  for (const item of createdReturnItems) {
    const pId = item.return_purchase_id.toString();
    const mId = item.material_id.toString();

    if (!purchaseUpdates.has(pId)) {
      purchaseUpdates.set(pId, new Map());
    }

    const materialMap = purchaseUpdates.get(pId)!;
    const currentQty = materialMap.get(mId) || 0;

    materialMap.set(mId, currentQty + item.return_quantity);
  }

  for (const [purchaseId, materials] of purchaseUpdates) {
    const purchase = await Purchase.findById(purchaseId);

    if (!purchase) {
      throw new ApiError(
        httpStatus.NOT_FOUND,
        `Purchase with ID ${purchaseId} not found`
      );
    }

    for (const [materialId, qty] of materials) {
      const purchaseItem = purchase.purchase_items.find(
        (item: IPurchaseItem) => item.material_id.toString() === materialId
      );

      if (purchaseItem) {
        if (!purchaseItem.return_ids) {
          purchaseItem.return_ids = [];
        }

        purchaseItem.return_ids.push({
          return_id: savedReturn._id,
          return_quantity: qty,
        });

        if (data.return_status === "completed") {
          purchaseItem.remaining_quantity -= qty;
        }
      }
    }

    await purchase.save();
  }

  if (data.return_status === "completed") {
    let totalReturnAmount = 0;

    for (const item of createdReturnItems) {
      const returnQty = item.return_quantity;
      const returnPrice = item.return_price;

      await Material.findByIdAndUpdate(item.material_id, {
        $inc: { material_quantity: -returnQty },
      });

      totalReturnAmount += returnQty * returnPrice;
    }

    await SupplierModel.findByIdAndUpdate(data.supplier_id, {
      $inc: { account_balance: totalReturnAmount },
    });
  }

  return savedReturn;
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
    .select(
      "supplier_id return_note return_status return_materials createdAt updatedAt"
    )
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

const getReturnMaterialsBySupplierId = async (supplierId: string) => {
  try {
    if (!Types.ObjectId.isValid(supplierId)) {
      throw new ApiError(httpStatus.BAD_REQUEST, "Invalid supplier ID");
    }

    const supplierObjectId = new Types.ObjectId(supplierId);

    // Fetch supplier and returns in parallel
    const [supplier, returns] = await Promise.all([
      SupplierModel.findById(supplierObjectId)
        .select("supplier_name supplier_phone supplier_address account_balance")
        .lean(),

      ReturnMaterials.aggregate([
        {
          // Match returns for this supplier
          $match: {
            supplier_id: supplierObjectId,
          },
        },
        {
          // Lookup return material items
          $lookup: {
            from: "return_materials_items",
            localField: "return_materials",
            foreignField: "_id",
            as: "return_items_data",
          },
        },
        {
          // Unwind to process each item
          $unwind: {
            path: "$return_items_data",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          // Lookup material details
          $lookup: {
            from: "materials",
            localField: "return_items_data.material_id",
            foreignField: "_id",
            as: "material_info",
          },
        },
        {
          // Unwind material info
          $unwind: {
            path: "$material_info",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          // Lookup purchase details
          $lookup: {
            from: "purchases",
            localField: "return_items_data.return_purchase_id",
            foreignField: "_id",
            as: "purchase_info",
          },
        },
        {
          // Unwind purchase info
          $unwind: {
            path: "$purchase_info",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          // Group back by return document
          $group: {
            _id: "$_id",
            supplier_id: { $first: "$supplier_id" },
            return_note: { $first: "$return_note" },
            return_status: { $first: "$return_status" },
            createdAt: { $first: "$createdAt" },
            updatedAt: { $first: "$updatedAt" },
            items: {
              $push: {
                _id: "$return_items_data._id",
                material: {
                  _id: "$material_info._id",
                  material_name: "$material_info.material_name",
                  material_id: "$material_info.material_id",
                  material_unit_name: "$material_info.material_unit_name",
                },
                return_quantity: "$return_items_data.return_quantity",
                return_price: "$return_items_data.return_price",
                total_amount: {
                  $multiply: [
                    "$return_items_data.return_quantity",
                    "$return_items_data.return_price",
                  ],
                },
                purchase: {
                  _id: "$purchase_info._id",
                  invoice_id: "$purchase_info.invoice_id",
                },
              },
            },
          },
        },
        {
          // Calculate total return amount for each return
          $addFields: {
            total_return_amount: {
              $sum: "$items.total_amount",
            },
          },
        },
        {
          // Sort by creation date (newest first)
          $sort: { createdAt: -1 },
        },
      ]),
    ]);

    if (!supplier) {
      throw new ApiError(httpStatus.NOT_FOUND, "Supplier not found");
    }

    if (returns.length === 0) {
      return {
        supplier: {
          _id: supplier._id,
          supplier_name: supplier.supplier_name,
          supplier_phone: supplier.supplier_phone,
          supplier_address: supplier.supplier_address,
          account_balance: supplier.account_balance,
        },
        summary: {
          total_returns: 0,
          total_return_amount: 0,
          pending_returns: 0,
          completed_returns: 0,
        },
        returns: [],
      };
    }

    // Calculate summary statistics
    const totalReturnAmount = returns.reduce(
      (sum, ret) => sum + (ret.total_return_amount || 0),
      0
    );

    const pendingReturns = returns.filter(
      (ret) => ret.return_status === "pending"
    ).length;

    const completedReturns = returns.filter(
      (ret) => ret.return_status === "completed"
    ).length;

    // Format response
    const formattedReturns = returns.map((ret) => ({
      _id: ret._id.toString(),
      return_note: ret.return_note,
      return_status: ret.return_status,
      total_return_amount: ret.total_return_amount,
      items: ret.items.map((item: any) => ({
        _id: item._id?.toString(),
        material: {
          _id: item.material._id?.toString(),
          material_name: item.material.material_name,
          material_id: item.material.material_id,
          material_unit_name: item.material.material_unit_name,
        },
        return_quantity: item.return_quantity,
        return_price: item.return_price,
        total_amount: item.total_amount,
        purchase: {
          _id: item.purchase._id?.toString(),
          invoice_id: item.purchase.invoice_id,
        },
      })),
      createdAt: ret.createdAt,
      updatedAt: ret.updatedAt,
    }));

    return {
      supplier: {
        _id: supplier._id,
        supplier_name: supplier.supplier_name,
        supplier_phone: supplier.supplier_phone,
        supplier_address: supplier.supplier_address,
        account_balance: supplier.account_balance,
      },
      summary: {
        total_returns: returns.length,
        total_return_amount: totalReturnAmount,
        pending_returns: pendingReturns,
        completed_returns: completedReturns,
      },
      returns: formattedReturns,
    };
  } catch (error) {
    console.error("Error fetching return materials by supplier:", error);
    throw error;
  }
};

export const ReturnMaterialService = {
  createReturnMaterial,
  getAllReturnMaterials,
  getSingleReturnMaterial,
  updateReturnMaterial,
  getReturnMaterialsBySupplierId,
};
