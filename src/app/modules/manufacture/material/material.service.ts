import { SortOrder, Types } from "mongoose";
import ApiError from "../../../../errors/ApiError";
import { paginationHelper } from "../../../../helpers/paginationHelper";
import { IPaginationOptions } from "../../../../interfaces/paginationType";
import { IFilterOption } from "../../orders/order/order.interface";
import { IMaterial, IMaterialPayload } from "./material.interface";
import httpStatus from "http-status";
import { ISupplier } from "../../supplier/supplier.interface";
import { Material } from "./material.model";
import { generateMaterialId } from "./material.utils";
import { IPurchase } from "../ManufacturePurchase/manufacturePurchase.interface";
import { Purchase } from "../ManufacturePurchase/manufacturePurchase.model";

const createMaterial = async (data: IMaterialPayload) => {
  const exist = await Material.findOne({
    material_name: data.material_name,
  });

  if (exist) {
    throw new ApiError(httpStatus.CONFLICT, "Material Already exist");
  }
  const materialId = await generateMaterialId();

  const material = await Material.create({
    ...data,
    material_id: materialId,
  });
  if (!material) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Failed to create Material");
  }

  return;
};

const getAllMaterials = async (
  filters: IFilterOption,
  paginationOptions: IPaginationOptions
) => {
  const { searchTerm, ...filterData } = filters;

  const searchFields = [
    "material_id",
    "material_name",
    "material_unit_name",
    "material_status",
  ];
  const andCondition = [];

  if (searchTerm) {
    andCondition.push({
      $or: searchFields.map((field) => ({
        [field]: { $regex: searchTerm, $options: "i" },
      })),
    });
  }

  // Filter conditions
  if (Object.keys(filterData).length) {
    andCondition.push({
      $and: Object.entries(filterData).map(([field, value]) => ({
        [field]: value,
      })),
    });
  }

  const whereCondition = andCondition.length > 0 ? { $and: andCondition } : {};

  const { page, limit, skip, sort_by, sort_order } =
    paginationHelper.calculatePagination(paginationOptions);

  const sortConditions: { [key: string]: SortOrder } = {};
  if (sort_by && sort_order) {
    sortConditions[sort_by] = sort_order;
  }

  const data = await Material.find(whereCondition)
    .sort({ ...sortConditions, createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Material.countDocuments(whereCondition);

  return {
    meta: { page, limit, total },
    data,
  };
};

const getSingleMaterial = async (id: string) => {
  const material = await Material.findById(id);

  if (!material) {
    throw new ApiError(httpStatus.NOT_FOUND, "Material not found");
  }
  return material;
};

const updateMaterial = async (id: string, payload: Partial<IMaterial>) => {
  if (payload.material_name) {
    const exist = await Material.findOne({
      material_name: payload.material_name,
      _id: { $ne: id },
    });

    if (exist) {
      throw new ApiError(
        httpStatus.CONFLICT,
        "Material with this name already exists"
      );
    }
  }

  const updatedMaterial = await Material.findByIdAndUpdate(
    id,
    { $set: payload },
    { new: true, runValidators: true }
  );

  if (!updatedMaterial) {
    throw new ApiError(httpStatus.NOT_FOUND, "Material not found");
  }

  return updatedMaterial;
};

const deleteMaterial = async (id: string) => {
  const deletedMaterial = await Material.findByIdAndDelete(id);
  if (!deletedMaterial) {
    throw new ApiError(httpStatus.NOT_FOUND, "Material not found");
  }
  return;
};

const getMaterialPurchasesByMaterialId = async (materialId: string) => {
  try {
    if (!Types.ObjectId.isValid(materialId)) {
      throw new Error("Invalid material ID");
    }

    const material = await Material.findById(materialId)
      .select(
        "material_name material_status material_buying_price material_id material_unit_name"
      )
      .lean<IMaterial>();

    if (!material) {
      throw new Error("Material not found");
    }

    const purchases = await Purchase.find({
      "purchase_items.material_id": new Types.ObjectId(materialId),
    })
      .populate("supplier_id", "supplier_name supplier_phone supplier_address")
      .sort({ createdAt: -1 })
      .lean<IPurchase[]>();

    if (purchases.length === 0) {
      return {
        material: {
          _id: material._id,
          material_name: material.material_name,
          material_status: material.material_status,
          material_buying_price: material.material_buying_price,
          material_id: material.material_id,
          material_unit_name: material.material_unit_name,
        },
        summary: {
          total_quantity: 0,
          total_remaining_quantity: 0,
        },
        purchases: [],
      };
    }

    const purchaseInfo = purchases.map((purchase) => {
      const materialItems = purchase.purchase_items.filter(
        (item) => item.material_id.toString() === materialId
      );

      return {
        purchase_id: purchase._id!.toString(),
        supplier: {
          _id: (purchase.supplier_id as ISupplier)._id.toString(),
          supplier_name: (purchase.supplier_id as ISupplier).supplier_name,
          supplier_phone: (purchase.supplier_id as ISupplier).supplier_phone,
          supplier_address: (purchase.supplier_id as ISupplier)
            .supplier_address,
        },
        items: materialItems.map((item) => ({
          material_buying_price: item.material_buying_price,
          material_quantity: item.material_quantity,
          remaining_quantity: item.remaining_quantity,
        })),
        createdAt: purchase.createdAt,
        updatedAt: purchase.updatedAt,
      };
    });

    const totalQuantity = purchaseInfo.reduce(
      (sum, p) =>
        sum + p.items.reduce((s, item) => s + item.material_quantity, 0),
      0
    );
    const totalRemainingQuantity = purchaseInfo.reduce(
      (sum, p) =>
        sum + p.items.reduce((s, item) => s + item.remaining_quantity, 0),
      0
    );

    return {
      material: {
        _id: material._id,
        material_name: material.material_name,
        material_status: material.material_status,
        material_buying_price: material.material_buying_price,
        material_id: material.material_id,
        material_unit_name: material.material_unit_name,
      },
      summary: {
        total_quantity: totalQuantity,
        total_remaining_quantity: totalRemainingQuantity,
      },
      purchases: purchaseInfo,
    };
  } catch (error) {
    console.error("Error fetching material purchases:", error);
    throw error;
  }
};

const getActiveMaterialsAggregate = async (searchQuery?: string) => {
  try {
    const pipeline: any[] = [
      {
        $match: {
          material_status: "active",
          material_quantity: { $ne: 0 },
        },
      },
    ];

    if (searchQuery) {
      pipeline.push({
        $match: {
          $or: [
            { material_id: { $regex: searchQuery, $options: "i" } },
            { material_name: { $regex: searchQuery, $options: "i" } },
          ],
        },
      });
    }

    pipeline.push({
      $project: {
        _id: 1,
        material_id: 1,
        material_name: 1,
        material_unit_name: 1,
      },
    });

    pipeline.push({
      $sort: { material_name: 1 },
    });

    const materials = await Material.aggregate(pipeline);

    return materials;
  } catch (error) {
    console.error("Error fetching active materials:", error);
    throw error;
  }
};

export const MaterialService = {
  createMaterial,
  getAllMaterials,
  getSingleMaterial,
  updateMaterial,
  deleteMaterial,
  getMaterialPurchasesByMaterialId,
  getActiveMaterialsAggregate,
};
