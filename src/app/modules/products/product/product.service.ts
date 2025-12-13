import mongoose, { SortOrder } from "mongoose";
import httpStatus from "http-status";
import { IProduct } from "./product.interface";
import { Product } from "./product.model";
import ApiError from "../../../../errors/ApiError";
import { IPaginationOptions } from "../../../../interfaces/paginationType";
import { paginationHelper } from "../../../../helpers/paginationHelper";
import { IFilterOption } from "../../orders/order/order.interface";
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

    let productId: string | undefined;

    if (!parsedData?.product_id) {
      productId = await generateProductId();
    }

    // const barcode = generateBarcode(
    //   parsedData.product_name,
    //   productId,
    //   parsedData.product_unit_name
    // );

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
          product_barcode: parsedData?.product_id || productId,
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

  const searchFields = [
    "product_id",
    "product_name",
    "product_unit_name",
    "status",
  ];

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
      $and: Object.entries(filterData).map(([field, value]) => {
        if (field === "category_id") {
          return { category_id: new Types.ObjectId(value as string) };
        }
        return { [field]: value };
      }),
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
        model: "Material",
      },
      {
        path: "category_id",
        model: "Category",
      },
    ])
    .sort({ ...sortConditions, createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .lean();

  const total = await Product.countDocuments(whereCondition);

  return {
    meta: { page, limit, total },
    data,
  };
};

const getAllProductsForProduction = async () => {
  const data = await Product.aggregate([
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
        let: { materialIds: "$product_materials.material_id" },
        pipeline: [
          {
            $unwind: "$purchase_items",
          },
          {
            $match: {
              $expr: {
                $in: ["$purchase_items.material_id", "$$materialIds"],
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
            input: "$product_materials",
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
        material_count: { $size: "$product_materials" },
        product_materials: 1,
        createdAt: 1,
        updatedAt: 1,
      },
    },
    {
      $sort: { createdAt: -1 },
    },
  ]);

  return {
    data,
  };
};

const getAllActiveProducts = async (query: any) => {
  const { search } = query;

  const filter: any = { status: "active" };

  if (search) {
    filter.$or = [
      { product_name: { $regex: search, $options: "i" } },
      { product_id: { $regex: search, $options: "i" } },
    ];
  }

  const products = await Product.find(filter)
    .select("_id product_id product_name product_unit_name")
    .sort({ createdAt: -1 });

  return products;
};

export const ProductService = {
  createProduct,
  getAllProducts,
  getAllProductsForProduction,
  getAllActiveProducts,
};
