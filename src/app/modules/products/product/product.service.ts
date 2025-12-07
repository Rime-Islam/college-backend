import mongoose, { SortOrder, Types } from "mongoose";
import httpStatus from "http-status";
import { IProduct } from "./product.interface";
import { Product } from "./product.model";
import ApiError from "../../../../errors/ApiError";
import { IPaginationOptions } from "../../../../interfaces/paginationType";
import { paginationHelper } from "../../../../helpers/paginationHelper";
import { Stock } from "../../stock/stock.model";
import { IFilterOption } from "../../orders/order/order.interface";
import { createPriceHistory } from "../productPriceHistory/productPriceHistory.service";
import { Purchase } from "../../manufacture/purchase/purchase.model";
import { generateBarcode, generateProductId } from "./product.utils";

const createProduct = async (
  author_id: string,
  parsedData: IProduct,
  productFile: string | undefined,
  productFile_key: string | undefined
) => {
  console.log(author_id);
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const productId = generateProductId(parsedData.product_name);

    const barcode = generateBarcode(
      parsedData.product_name,
      productId,
      parsedData.product_unit_name
    );

    if (productFile && productFile_key) {
      parsedData.product_image = {
        location: productFile,
        key: productFile_key,
      };
    }

    const product = await Product.create(
      [
        {
          ...parsedData,
          product_id: parsedData?.product_id || productId,
          product_barcode: barcode,
        },
      ],
      { session }
    );

    if (!product || !product[0]) {
      throw new ApiError(httpStatus.BAD_REQUEST, "Failed to create product");
    }

    // if (product[0].product_price && product[0].product_price > 0) {
    //   await createPriceHistory(
    //     {
    //       product_id: product[0]._id,
    //       price_update_updated_by: author_id,
    //       product_updated_price: product[0].product_price,
    //       product_previous_price: 0,
    //       product_quantity: parsedData.product_quantity || 0,
    //     },
    //     session
    //   );
    // }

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

  const searchFields = ["product_name", "product_unit_name", "status"];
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

  const whereCondition = andCondition.length ? { $and: andCondition } : {};

  const { page, limit, skip, sort_by, sort_order } =
    paginationHelper.calculatePagination(paginationOptions);

  const sortConditions: { [key: string]: SortOrder } = {};
  if (sort_by && sort_order) {
    sortConditions[sort_by] = sort_order;
  }

  const data = await Product.find(whereCondition)
    .populate([
      {
        path: "product_materials.material_id",
        model: "material",
      },
      {
        path: "category_id",
        model: "category",
      },
    ])
    .sort({
      ...sortConditions,
      createdAt: -1,
    })
    .skip(skip)
    .limit(limit)
    .lean();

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

  const purchaseIds = manuProducts.map((p) => p.purchase);

  const purchaseDetails = await Purchase.find({
    _id: { $in: purchaseIds },
  })
    .populate("material_id", "material_name unit price")
    .populate("supplier_id", "supplier_name phone email");

  // merge back into array
  const result = manuProducts.map((m) => ({
    manufacture_cost: m.manufacture_cost,
    manufacture_quantity: m.manufacture_quantity,
    purchase: purchaseDetails.find((p) =>
      m?.purchase ? p._id.toString() === m?.purchase.toString() : null
    ),
  }));

  return {
    ...product.toObject(),
    manufacture_products: result,
  };
};

const SellingProduct = async (
  id: string,
  parsedData: IProductPayload & {
    manufacture?: {
      manufacture_products?: Array<{
        purchase?: string;
        manufacture_quantity?: number;
        manufacture_cost?: number;
      }>;
    };
    status?: string;
  },
  userId: string
) => {
  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    const existingProduct = await Product.findById(id).session(session);

    if (!existingProduct) {
      throw new ApiError(httpStatus.NOT_FOUND, "Product not found");
    }

    // Calculate final selling price after discounts
    let finalSellingPrice =
      parsedData.product_price || existingProduct.product_price || 0;

    if (parsedData.discount_amount) {
      finalSellingPrice -= parsedData.discount_amount;
    } else if (parsedData.discount_percentage) {
      const discountAmount =
        (finalSellingPrice * parsedData.discount_percentage) / 100;
      finalSellingPrice -= discountAmount;
    }

    // Calculate new product quantity
    const stockQuantity = parsedData.product_quantity || 0;
    const newProductQuantity =
      (existingProduct.product_quantity || 0) + stockQuantity;

    // Update product
    const updatedProduct = await Product.findByIdAndUpdate(
      id,
      {
        $set: {
          product_price: finalSellingPrice,
          product_quantity: newProductQuantity,
          product_buying_price: parsedData.product_buying_price,
          discount_percentage: parsedData.discount_percentage,
          discount_amount: parsedData.discount_amount,
          status: parsedData.status,
          manufacture: parsedData.manufacture,
        },
      },
      { new: true, runValidators: true, session }
    );

    if (!updatedProduct) {
      throw new ApiError(httpStatus.NOT_FOUND, "Product update failed");
    }

    // Create stock entry
    await Stock.create(
      [
        {
          product_id: updatedProduct._id,
          product_manufacture_cost: parsedData.product_buying_price,
          product_price: finalSellingPrice,
          quantity: stockQuantity,
          remaining_quantity: stockQuantity,
          stock_manage_status:
            parsedData.status ?? updatedProduct.status ?? "active",
          created_by: userId,
        },
      ],
      { session }
    );

    // Create price history
    await createPriceHistory(
      {
        product_id: new Types.ObjectId(id),
        price_update_updated_by: userId as string,
        product_updated_price: finalSellingPrice,
        product_previous_price: existingProduct?.product_price || 0,
        product_quantity: newProductQuantity,
      },
      session
    );

    await session.commitTransaction();
    session.endSession();

    return updatedProduct;
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Error updating product:", error);
    throw error;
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
