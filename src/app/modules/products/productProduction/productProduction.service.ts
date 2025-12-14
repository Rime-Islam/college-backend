import { SortOrder, startSession, Types } from "mongoose";
import httpStatus from "http-status";
import { IProductProductionPayload } from "./productProduction.interface";
import { IFilterOption } from "../../orders/order/order.interface";
import { IPaginationOptions } from "../../../../interfaces/paginationType";
import { Product } from "../product/product.model";
import { IMaterial } from "../../manufacture/material/material.interface";
import { Material } from "../../manufacture/material/material.model";
import { Purchase } from "../../manufacture/ManufacturePurchase/manufacturePurchase.model";
import { ProductProduction } from "./productProduction.model";
import ApiError from "../../../../errors/ApiError";
import { paginationHelper } from "../../../../helpers/paginationHelper";

const createProductionProduct = async (
  payload: IProductProductionPayload[]
) => {
  const session = await startSession();
  session.startTransaction();

  try {
    const createdProductions = [];
    for (const productPayload of payload) {
      const {
        product_id,
        product_buying_price,
        product_selling_price,
        product_quantity,
      } = productPayload;

      const product = await Product.findById(product_id).session(session);

      if (!product) {
        throw new ApiError(
          httpStatus.NOT_FOUND,
          `Product with ID ${product_id} not found!`
        );
      }

      if (
        !product.product_materials ||
        product.product_materials.length === 0
      ) {
        throw new ApiError(
          httpStatus.BAD_REQUEST,
          `Product ${
            product.product_name || product_id
          } has no materials defined for production`
        );
      }

      const materialDeductions: Array<{
        material_id: Types.ObjectId;
        totalRequired: number;
        material: IMaterial;
      }> = [];

      // Calculate material requirements
      for (const materialItem of product.product_materials) {
        const material = await Material.findById(
          materialItem.material_id
        ).session(session);

        if (!material) {
          throw new ApiError(
            httpStatus.NOT_FOUND,
            `Material with ID ${materialItem.material_id} not found`
          );
        }

        const totalMaterialQuantity =
          materialItem.material_quantity * product_quantity;
        const availableMaterial = material.material_quantity || 0;

        if (availableMaterial < totalMaterialQuantity) {
          throw new ApiError(
            httpStatus.BAD_REQUEST,
            `Insufficient material: ${material.material_name}. Required: ${totalMaterialQuantity}, Available: ${availableMaterial}`
          );
        }

        materialDeductions.push({
          material_id: materialItem.material_id,
          totalRequired: totalMaterialQuantity,
          material: material,
        });
      }

      // Validate purchase availability
      for (const deduction of materialDeductions) {
        const purchases = await Purchase.find({
          "purchase_items.material_id": deduction.material_id,
        })
          .sort({ createdAt: 1 })
          .session(session);

        if (purchases.length === 0) {
          throw new ApiError(
            httpStatus.NOT_FOUND,
            `No purchases found for material: ${deduction.material.material_name}`
          );
        }

        let totalAvailableRemaining = 0;
        for (const purchase of purchases) {
          for (const purchaseItem of purchase.purchase_items) {
            if (
              purchaseItem.material_id.toString() ===
              deduction.material_id.toString()
            ) {
              totalAvailableRemaining += purchaseItem.remaining_quantity;
            }
          }
        }

        if (totalAvailableRemaining <= 0) {
          throw new ApiError(
            httpStatus.BAD_REQUEST,
            `No remaining quantity available for material: ${deduction.material.material_name}`
          );
        }

        if (totalAvailableRemaining < deduction.totalRequired) {
          throw new ApiError(
            httpStatus.BAD_REQUEST,
            `Insufficient remaining quantity in purchases for material: ${deduction.material.material_name}. Required: ${deduction.totalRequired}, Available: ${totalAvailableRemaining}`
          );
        }
      }

      for (const deduction of materialDeductions) {
        let remainingToDeduct = deduction.totalRequired;

        const purchases = await Purchase.find({
          "purchase_items.material_id": deduction.material_id,
        })
          .sort({ createdAt: 1 })
          .session(session);

        for (const purchase of purchases) {
          if (remainingToDeduct <= 0) break;

          let updated = false;

          for (const purchaseItem of purchase.purchase_items) {
            if (
              purchaseItem.material_id.toString() ===
                deduction.material_id.toString() &&
              purchaseItem.remaining_quantity > 0
            ) {
              const deductAmount = Math.min(
                purchaseItem.remaining_quantity,
                remainingToDeduct
              );

              purchaseItem.remaining_quantity -= deductAmount;
              remainingToDeduct -= deductAmount;
              updated = true;

              if (remainingToDeduct <= 0) break;
            }
          }

          if (updated) {
            await Purchase.findByIdAndUpdate(
              purchase._id,
              { purchase_items: purchase.purchase_items },
              { session }
            );
          }
        }

        if (remainingToDeduct > 0) {
          throw new ApiError(
            httpStatus.BAD_REQUEST,
            `Failed to deduct sufficient quantity for material: ${deduction.material.material_name}. Still need: ${remainingToDeduct}`
          );
        }

        await Material.findByIdAndUpdate(
          deduction.material_id,
          {
            $inc: { material_quantity: -deduction.totalRequired },
          },
          { session }
        );
      }

      const updateFields: any = {};

      if (product_buying_price !== undefined) {
        updateFields.product_buying_price = product_buying_price;
      }

      const currentQuantity = product.product_quantity || 0;
      updateFields.product_quantity = currentQuantity + product_quantity;

      if (product_selling_price !== undefined) {
        const currentPrice = product.product_price || 0;

        if (currentPrice > 0) {
          updateFields.product_price =
            (currentPrice + product_selling_price) / 2;
        } else {
          updateFields.product_price = product_selling_price;
        }
      }

      const updatedProduct = await Product.findByIdAndUpdate(
        product_id,
        { $set: updateFields },
        { new: true, session }
      );

      if (!updatedProduct) {
        throw new ApiError(
          httpStatus.INTERNAL_SERVER_ERROR,
          `Failed to update product ${product_id}`
        );
      }

      // Create production record
      const productProduction = await ProductProduction.create(
        [
          {
            product_id,
            product_buying_price,
            product_selling_price,
            product_quantity,
            remaining_quantity: product_quantity,
          },
        ],
        { session }
      );

      createdProductions.push(productProduction[0]);
    }

    await session.commitTransaction();

    return createdProductions;
  } catch (error: any) {
    await session.abortTransaction();

    if (error instanceof ApiError) {
      throw error;
    }

    throw new ApiError(
      httpStatus.INTERNAL_SERVER_ERROR,
      error.message || "Failed to create product production"
    );
  } finally {
    session.endSession();
  }
};

const getAllProductProduction = async (
  filters: IFilterOption,
  paginationOptions: IPaginationOptions
) => {
  const { searchTerm, ...filterData } = filters;

  const andCondition = [];

  if (searchTerm) {
    // Optional
  }

  if (Object.keys(filterData).length) {
    andCondition.push({
      $and: Object.entries(filterData).map(([field, value]) => ({
        [field]: value,
      })),
    });
  }

  const whereCondition = andCondition.length ? { $and: andCondition } : {};

  const { page, limit, skip, sort_by, sort_order } =
    paginationHelper.calculatePagination(paginationOptions);

  const sortConditions: { [key: string]: SortOrder } = {};
  if (sort_by && sort_order) {
    sortConditions[sort_by] = sort_order;
  }

  const data = await ProductProduction.find(whereCondition)
    .populate([
      {
        path: "product_id",
        model: "Product",
        populate: [
          {
            path: "category_id",
            model: "Category",
          },
        ],
      },
      //   {
      //     path: "expense_ids",
      //     model: "Expense",
      //   },
      //   {
      //     path: "return_ids",
      //     model: "Return",
      //   },
    ])
    .sort({
      ...sortConditions,
      createdAt: -1,
    })
    .skip(skip)
    .limit(limit)
    .lean();

  const total = await ProductProduction.countDocuments(whereCondition);

  return {
    meta: { page, limit, total },
    data,
  };
};

const getProductById = async (productId: string) => {
  const data = await Product.aggregate([
    {
      $match: {
        _id: new Types.ObjectId(productId),
      }
    },
    {
      $lookup: {
        from: "materials",
        localField: "product_materials.material_id",
        foreignField: "_id",
        as: "materials_info",
      },
    },
    {
      $lookup: {
        from: "purchases",
        let: { 
          materialIds: { 
            $ifNull: ["$product_materials.material_id", []] 
          } 
        },
        pipeline: [
          {
            $unwind: "$purchase_items",
          },
          {
            $match: {
              $expr: {
                $and: [
                  { $isArray: "$$materialIds" },
                  { $gt: [{ $size: "$$materialIds" }, 0] },
                  { $in: ["$purchase_items.material_id", "$$materialIds"] }
                ]
              },
            },
          },
          {
            $group: {
              _id: "$purchase_items.material_id",
              purchases: {
                $push: {
                  invoice_id: "$invoice_id",
                  material_buying_price:
                    "$purchase_items.material_buying_price",
                  material_quantity: "$purchase_items.material_quantity",
                  remaining_quantity: "$purchase_items.remaining_quantity",
                  return_ids: "$purchase_items.return_ids",
                  expense_ids: "$purchase_items.expense_ids",
                  createdAt: "$createdAt",
                },
              },
              total_purchased: { $sum: "$purchase_items.material_quantity" },
              total_remaining: { $sum: "$purchase_items.remaining_quantity" },
            },
          },
        ],
        as: "purchase_data",
      },
    },
    {
      $addFields: {
        product_materials: {
          $map: {
            input: { $ifNull: ["$product_materials", []] },
            as: "pm",
            in: {
              material_id: "$$pm.material_id",
              material_quantity: "$$pm.material_quantity",
              material_info: {
                $arrayElemAt: [
                  {
                    $filter: {
                      input: "$materials_info",
                      cond: { $eq: ["$$this._id", "$$pm.material_id"] },
                    },
                  },
                  0,
                ],
              },
              purchase_info: {
                $arrayElemAt: [
                  {
                    $filter: {
                      input: "$purchase_data",
                      cond: { $eq: ["$$this._id", "$$pm.material_id"] },
                    },
                  },
                  0,
                ],
              },
            },
          },
        },
      },
    },
    {
      $project: {
        _id: 1,
        product_name: 1,
        product_id: 1,
        product_unit_name: 1,
        product_quantity: 1,
        product_image: 1,
        status: 1,
        category_id: 1,
        material_count: { $size: { $ifNull: ["$product_materials", []] } },
        product_materials: 1,
        createdAt: 1,
        updatedAt: 1,
      },
    },
  ]);

  return data;
};

const getProductForDamageGoods = async (productId: string) => {
  const data = await ProductProduction.aggregate([
    {
      $match: {
        product_id: new Types.ObjectId(productId),
        remaining_quantity: { $gt: 0 }
      }
    },
    {
      $lookup: {
        from: "products",
        localField: "product_id",
        foreignField: "_id",
        as: "product_info"
      }
    },
    {
      $unwind: {
        path: "$product_info",
        preserveNullAndEmptyArrays: true
      }
    },
    {
      $project: {
        _id: 1,
        product_id: 1,
        product_buying_price: 1,
        remaining_quantity: 1,
        product_name: "$product_info.product_name",
        product_unit_name: "$product_info.product_unit_name",
      }
    },
    {
      $sort: { createdAt: -1 }
    }
  ]);

  return data;
};

export const ProductProductionService = {
  createProductionProduct,
  getAllProductProduction,
  getProductById,
  getProductForDamageGoods,
};
