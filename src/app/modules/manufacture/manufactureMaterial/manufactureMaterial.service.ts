import { SortOrder, Types } from "mongoose";
import ApiError from "../../../../errors/ApiError";
import { paginationHelper } from "../../../../helpers/paginationHelper";
import { IPaginationOptions } from "../../../../interfaces/paginationType";
import { IFilterOption } from "../../order/order.interface";
import {
  IManufactureMaterial,
  IManufactureMaterialPayload,
} from "./manufactureMaterial.interface";
import { ManufactureMaterial } from "./manufactureMaterial.model";
import httpStatus from "http-status";
import { ManufacturePurchase } from "../manufacturePurchase/manufacturePurchase.model";
import { IManufacturePurchase } from "../manufacturePurchase/manufacturePurchase.interface";
import { ISupplier } from "../../supplier/supplier.interface";

const createMaterial = async (data: IManufactureMaterialPayload) => {
  const exist = await ManufactureMaterial.findOne({
    manufacture_material_name: data.manufacture_material_name,
  });

  if (exist) {
    throw new ApiError(httpStatus.CONFLICT, "Material Already exist");
  }

  const Material = await ManufactureMaterial.create(data);
  if (!Material) {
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
    "manufacture_material_name",
    "manufacture_material_unit",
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

  const data = await ManufactureMaterial.find(whereCondition)
    .sort({ ...sortConditions, createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await ManufactureMaterial.countDocuments(whereCondition);

  return {
    meta: { page, limit, total },
    data,
  };
};

const getSingleMaterial = async (id: string) => {
  const Material = await ManufactureMaterial.findById(id);

  if (!Material) {
    throw new ApiError(httpStatus.NOT_FOUND, "Material not found");
  }
  return Material;
};

const updateMaterial = async (
  id: string,
  payload: Partial<IManufactureMaterial>
) => {
  if (payload.manufacture_material_name) {
    const exist = await ManufactureMaterial.findOne({
      manufacture_material_name: payload.manufacture_material_name,
      _id: { $ne: id },
    });

    if (exist) {
      throw new ApiError(
        httpStatus.CONFLICT,
        "Material with this name already exists"
      );
    }
  }

  const updatedMaterial = await ManufactureMaterial.findByIdAndUpdate(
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
  const deletedMaterial = await ManufactureMaterial.findByIdAndDelete(id);
  if (!deletedMaterial) {
    throw new ApiError(httpStatus.NOT_FOUND, "Material not found");
  }
  return;
};

const getMaterialPurchasesByMaterialId = async (
  materialId: string
) => {
  try {
    if (!Types.ObjectId.isValid(materialId)) {
      throw new Error('Invalid material ID');
    }

    const purchases = await ManufacturePurchase.find({
      material_id: new Types.ObjectId(materialId),
    })
      .populate('supplier_id', 'supplier_name supplier_phone supplier_address')
      .sort({ createdAt: -1 }) 
      .lean<IManufacturePurchase[]>();


    const purchaseInfo = purchases.map((purchase) => ({
      _id: purchase._id!.toString(),
      supplier: {
        _id: (purchase.supplier_id as ISupplier)._id.toString(),
        supplier_name: (purchase.supplier_id as ISupplier).supplier_name,
        supplier_phone: (purchase.supplier_id as ISupplier).supplier_phone,
        supplier_address: (purchase.supplier_id as ISupplier).supplier_address,
      },
      buying_price: purchase.buying_price,
      remaining_quantity: purchase.remaining_quantity,
      manufacture_purchase_quantity: purchase.manufacture_purchase_quantity,
      expire_date: purchase.expire_date,
      createdAt: purchase.createdAt,
      updatedAt: purchase.updatedAt,
    }));

    return purchaseInfo;
  } catch (error) {
    console.error('Error fetching material purchases:', error);
    throw error;
  }
};

export const manufactureMaterialService = {
  createMaterial,
  getAllMaterials,
  getSingleMaterial,
  updateMaterial,
  deleteMaterial,
  getMaterialPurchasesByMaterialId,
};
