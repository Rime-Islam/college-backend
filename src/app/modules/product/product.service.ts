import mongoose, { SortOrder, Types } from "mongoose";
import httpStatus from "http-status";
import { IProduct } from "./product.interface";
import { Product } from "./product.model";
import ApiError from "../../../errors/ApiError";
import { IPaginationOptions } from "../../../interfaces/paginationType";
import { IFilterOption } from "../order/order.interface";
import { paginationHelper } from "../../../helpers/paginationHelper";
import { Stock } from "../stock/stock.model";
import { ManufacturePurchase } from "../manufacture/manufacturePurchase/manufacturePurchase.model";
import { createPriceHistory } from "../productPriceHistory/productPriceHistory.service";

const createProduct = async (
  parsedData: IProduct,
  author_id: string // productFile: string | undefined,
  // productFile_key: string | undefined
) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction(); // START SESSION

    //   if (parsedData) {
    //     parsedData.product_image = {
    //       location: productFile,
    //       key: productFile_key,
    //     };

    const product = await Product.create([{ ...parsedData }], { session });

    if (!product || product.length === 0 || !product[0]) {
      throw new ApiError(httpStatus.BAD_REQUEST, "Failed to create product");
    }

    if (product[0]?.selling_price && product[0].selling_price > 0) {
      await createPriceHistory(
        {
          product_id: product[0]?._id as string,
          price_update_updated_by: author_id,
          product_updated_price: product[0]?.selling_price,
          product_previous_price: 0,
          product_quantity: parsedData.product_quantity || 0,
        },
        session
      );
    }

    await session.commitTransaction();
    session.endSession();
    return product[0];
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Error creating product:", error);
    throw new ApiError(httpStatus.BAD_REQUEST, "Error creating product");
  }
};

const getAllProducts = async (
  filters: IFilterOption,
  paginationOptions: IPaginationOptions
) => {
  const { searchTerm, ...filterData } = filters;

  const searchFields = ["product_name", "unit_name", "status"];
  const andCondition = [];

  if (searchTerm) {
    andCondition.push({
      $or: searchFields.map((field) => ({
        [field]: { $regex: searchTerm, $options: "i" },
      })),
    });
  }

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

  const data = await Product.find(whereCondition)
    .sort({
      ...sortConditions,
      createdAt: -1,
    })
    .skip(skip)
    .limit(limit);

  const total = await Product.countDocuments(whereCondition);

  return {
    meta: { page, limit, total },
    data,
  };
};

const getSingleProduct = async (id: string) => {
  const product = await Product.findById(id).populate({
    path: "manufacture.manufacture_products",
    select: "",
  });

  if (!product) throw new ApiError(404, "Product not found");

  const manuProducts = product.manufacture?.manufacture_products || [];

  const purchaseIds = manuProducts.map((p) => p.manufacture_purchase);

  const purchaseDetails = await ManufacturePurchase.find({
    _id: { $in: purchaseIds },
  })
    .populate("material_id", "material_name unit price")
    .populate("supplier_id", "supplier_name phone email");

  // merge back into array
  const result = manuProducts.map((m) => ({
    manufacture_cost: m.manufacture_cost,
    manufacture_quantity: m.manufacture_quantity,
    purchase: purchaseDetails.find((p) =>
      m?.manufacture_purchase
        ? p._id.toString() === m?.manufacture_purchase.toString()
        : null
    ),
  }));

  return {
    ...product.toObject(),
    manufacture_products: result,
  };
};

const SellingProduct = async (
  id: string,
  parsedData: Partial<IProduct>,
  userId: string
) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const existingProduct = await Product.findById(id).session(session);

    if (!existingProduct) {
      throw new ApiError(httpStatus.NOT_FOUND, "Product not found");
    }

    let totalManufactureCost = 0;

    if (parsedData.manufacture?.manufacture_products?.length) {
      parsedData.manufacture.manufacture_products.forEach((item) => {
        const cost =
          Number(item.manufacture_cost) * Number(item.manufacture_quantity);
        totalManufactureCost += cost;
      });

      parsedData.total_manufacture_cost = totalManufactureCost;

      for (const item of parsedData.manufacture.manufacture_products) {
        if (item.manufacture_purchase && item.manufacture_quantity) {
          const manufacturePurchase = await ManufacturePurchase.findById(
            item.manufacture_purchase
          ).session(session);

          if (!manufacturePurchase) {
            throw new ApiError(
              httpStatus.NOT_FOUND,
              `Manufacture purchase ${item.manufacture_purchase} not found`
            );
          }

          const newQuantity =
            manufacturePurchase.manufacture_purchase_quantity -
            Number(item.manufacture_quantity);

          if (newQuantity < 0) {
            throw new ApiError(
              httpStatus.BAD_REQUEST,
              `Insufficient quantity in manufacture purchase ${item.manufacture_purchase}. Available: ${manufacturePurchase.manufacture_purchase_quantity}, Required: ${item.manufacture_quantity}`
            );
          }

          await ManufacturePurchase.findByIdAndUpdate(
            item.manufacture_purchase,
            {
              $set: { manufacture_purchase_quantity: newQuantity },
            },
            { session }
          );
        }
      }
    }

    await Stock.findOne({ product_id: id }).session(session);

    const stockQuantity = parsedData.product_quantity || 0;

    const newProductQuantity =
      (existingProduct.product_quantity || 0) +
      (parsedData.product_quantity || 0);

    parsedData.product_quantity = newProductQuantity;

    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      { $set: parsedData },
      { new: true, runValidators: true, session }
    );
    if (!updatedProduct) {
      throw new ApiError(httpStatus.NOT_FOUND, "Product update failed");
    }
    if (!updatedProduct) {
      throw new ApiError(httpStatus.NOT_FOUND, "Product update failed");
    }

    await Stock.create(
      [
        {
          product_id: updatedProduct._id,
          product_manufacture_cost: totalManufactureCost,
          selling_price:
            parsedData.selling_price ?? updatedProduct.selling_price ?? 0,
          quantity: stockQuantity,
          stock_manage_status:
            parsedData.status ?? updatedProduct.status ?? "active",
          created_by: userId,
        },
      ],
      { session }
    );

    await createPriceHistory(
      {
        product_id: new Types.ObjectId(id),
        price_update_updated_by: userId as string,
        product_updated_price: updatedProduct?.selling_price || 0,
        product_previous_price: existingProduct?.selling_price || 0,
        product_quantity: newProductQuantity,
      },
      session
    );

    await session.commitTransaction();
    session.endSession();

    return;
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Error updating product:", error);
    throw new ApiError(httpStatus.BAD_REQUEST, "Error updating product");
  }
};

const deleteProduct = async (id: string) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();
    const deletedProduct = await Product.findByIdAndDelete(id, { session });

    if (!deletedProduct) {
      throw new ApiError(404, "Product not found");
    }
    await Stock.deleteMany({ product_id: id }, { session });

    await session.commitTransaction();
    session.endSession();

    return "Product and related stock deleted successfully";
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error(error);
    throw new ApiError(400, "Error deleting product");
  }
};

export const ProductService = {
  createProduct,
  getAllProducts,
  getSingleProduct,
  SellingProduct,
  deleteProduct,
};
