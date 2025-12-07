import { SortOrder, startSession, Types } from "mongoose";
import httpStatus from "http-status";
import { IProductProductionPayload } from './productProduction.interface';
import { IFilterOption } from "../../orders/order/order.interface";
import { IPaginationOptions } from "../../../../interfaces/paginationType";
import { Product } from "../product/product.model";
import { IMaterial } from "../../manufacture/material/material.interface";
import { Material } from "../../manufacture/material/material.model";
import { Purchase } from "../../manufacture/purchase/purchase.model";
import { ProductProduction } from "./productProduction.model";
import ApiError from "../../../../errors/ApiError";
import { paginationHelper } from "../../../../helpers/paginationHelper";


const createProductionProduct = async (
  payload: IProductProductionPayload
) => {
  const session = await startSession();
  session.startTransaction();

  try {
    const {
      product_id,
      product_buying_price,
      product_selling_price,
      product_quantity,
      product_quantity_alert,
    } = payload;

    // 1. Find product by product_id
    const product = await Product.findById(product_id).session(session);

    if (!product) {
      throw new ApiError(
        httpStatus.NOT_FOUND,
        'Product not found!'
      );
    }

    // Check if product has materials defined
    if (!product.product_materials || product.product_materials.length === 0) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        'Product has no materials defined for production'
      );
    }

    // Validate and prepare material deductions
    const materialDeductions: Array<{
      material_id: Types.ObjectId;
      totalRequired: number;
      material: IMaterial;
    }> = [];

    for (const materialItem of product.product_materials) {
      const material = await Material.findById(materialItem.material_id).session(
        session
      );

      if (!material) {
        throw new ApiError(
          httpStatus.NOT_FOUND,
          `Material with ID ${materialItem.material_id} not found`
        );
      }

      // Calculate total material quantity needed
      const totalMaterialQuantity =
        materialItem.material_quantity * product_quantity;
      const availableMaterial = material.material_quantity || 0;

      // Check if material quantity is sufficient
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

    // Validate purchase remaining quantities before deduction
    for (const deduction of materialDeductions) {
      const purchases = await Purchase.find({
        'purchase_items.material_id': deduction.material_id,
      })
        .sort({ createdAt: 1 })
        .session(session);

      if (purchases.length === 0) {
        throw new ApiError(
          httpStatus.NOT_FOUND,
          `No purchases found for material: ${deduction.material.material_name}`
        );
      }

      // Calculate total available remaining quantity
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

      // Check if remaining quantity is 0 or less
      if (totalAvailableRemaining <= 0) {
        throw new ApiError(
          httpStatus.BAD_REQUEST,
          `No remaining quantity available for material: ${deduction.material.material_name}`
        );
      }

      // Check if remaining quantity is sufficient
      if (totalAvailableRemaining < deduction.totalRequired) {
        throw new ApiError(
          httpStatus.BAD_REQUEST,
          `Insufficient remaining quantity in purchases for material: ${deduction.material.material_name}. Required: ${deduction.totalRequired}, Available: ${totalAvailableRemaining}`
        );
      }
    }

    // Process material deductions from purchases (FIFO - First In, First Out)
    for (const deduction of materialDeductions) {
      let remainingToDeduct = deduction.totalRequired;

      // Find purchases containing this material, sorted by creation date (FIFO)
      const purchases = await Purchase.find({
        'purchase_items.material_id': deduction.material_id,
      })
        .sort({ createdAt: 1 })
        .session(session);

      // Deduct from purchase items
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

            // Update remaining quantity in purchase item
            purchaseItem.remaining_quantity -= deductAmount;
            remainingToDeduct -= deductAmount;
            updated = true;

            if (remainingToDeduct <= 0) break;
          }
        }

        // Save the updated purchase
        if (updated) {
          await Purchase.findByIdAndUpdate(
            purchase._id,
            { purchase_items: purchase.purchase_items },
            { session }
          );
        }
      }

      // Double check if we successfully deducted all required material
      if (remainingToDeduct > 0) {
        throw new ApiError(
          httpStatus.BAD_REQUEST,
          `Failed to deduct sufficient quantity for material: ${deduction.material.material_name}. Still need: ${remainingToDeduct}`
        );
      }

      // Update material quantity in Material table
      await Material.findByIdAndUpdate(
        deduction.material_id,
        {
          $inc: { material_quantity: -deduction.totalRequired },
        },
        { session }
      );
    }

    // Prepare update fields for product
    const updateFields: any = {};

    // Update product buying price if provided
    if (product_buying_price !== undefined) {
      updateFields.product_buying_price = product_buying_price;
    }

    // Set new product_quantity_alert
    if (product_quantity_alert !== undefined) {
      updateFields.product_quantity_alert = product_quantity_alert;
    }

    // Increment product quantity
    const currentQuantity = product.product_quantity || 0;
    updateFields.product_quantity = currentQuantity + product_quantity;

    // Calculate average selling price
    if (product_selling_price !== undefined) {
      const currentPrice = product.product_price || 0;

      if (currentPrice > 0) {
        // Average the new and previous selling price
        updateFields.product_price = (currentPrice + product_selling_price) / 2;
      } else {
        // If no previous price, just use the new one
        updateFields.product_price = product_selling_price;
      }
    }

    // Update the product in the database
    const updatedProduct = await Product.findByIdAndUpdate(
      product_id,
      { $set: updateFields },
      { new: true, session }
    );

    if (!updatedProduct) {
      throw new ApiError(
        httpStatus.INTERNAL_SERVER_ERROR,
        'Failed to update product'
      );
    }

    // Create product production record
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

    // Commit the transaction
    await session.commitTransaction();

    return productProduction[0];
  } catch (error: any) {
    // Abort transaction on error
    await session.abortTransaction();
    
    // Re-throw ApiError as is
    if (error instanceof ApiError) {
      throw error;
    }
    
    // Wrap other errors
    throw new ApiError(
      httpStatus.INTERNAL_SERVER_ERROR,
      error.message || 'Failed to create product production'
    );
  } finally {
    // End session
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
    // Option 1: Search by populated product name (requires aggregation)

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
        model: "product",
        populate: [
          {
            path: "category_id",
            model: "category",
          },
        ],
      },
    //   {
    //     path: "expense_ids",
    //     model: "expense", 
    //   },
    //   {
    //     path: "return_ids",
    //     model: "return", 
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


export const ProductProductionService = {
createProductionProduct,
getAllProductProduction,
};