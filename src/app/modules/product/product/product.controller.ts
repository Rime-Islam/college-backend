import { Request, Response } from "express";
import httpStatus from "http-status";
import { ProductService } from "./product.service";
import catchAsync from "../../../../shared/catchAsync";
import sendResponse from "../../../../shared/sendResponse";
import pick from "../../../../shared/pick";
import { paginationFields } from "../../../../constants/paginationConst";
// import { FileUploadHelper } from "../../../../helpers/fileUploadHelpers";
// import { IProduct } from "./product.interface";
// import ApiError from "../../../../errors/ApiError";

const createProduct = catchAsync(async (req: Request, res: Response) => {
  const data = req.body;
  // let productFile;
  // let productFile_key;

  // if (req.files && "attachment" in req.files) {
  //   const productImage = req.files["attachment"][0];
  //   const uploadResult = await FileUploadHelper.uploadToSpaces(productImage);

  //   productFile = uploadResult?.Location;
  //   productFile_key = uploadResult?.Key;
  // }

  // let parsedData: IProduct;
  // try {
  //   parsedData = JSON.parse(req.body.productData);
  //   // eslint-disable-next-line @typescript-eslint/no-unused-vars
  // } catch (error) {
  //   throw new ApiError(
  //     httpStatus.BAD_REQUEST,
  //     "Invalid JSON in 'productData' field"
  //   );
  // }

  const result = await ProductService.createProduct(
    data
    // parsedData,
    // productFile,
    // productFile_key
  );

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Product created successfully",
    data: result,
  });
});

const getAllProducts = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, ["product_name", "unit_name", "search_term"]);
  const paginationOptions = pick(req.query, paginationFields);

  const result = await ProductService.getAllProducts(
    filters,
    paginationOptions
  );

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Products fetched successfully",
    meta: result.meta,
    data: result.data,
  });
});

const getSingleProduct = catchAsync(async (req: Request, res: Response) => {
  const result = await ProductService.getSingleProduct(req.params.id);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Product fetched successfully",
    data: result,
  });
});

const updateProduct = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  console.log(id)
  const data = req.body;
  const userId = req?.user?._id;
  // let productFile;
  // let productFile_key;

  // if (req.files && "attachment" in req.files) {
  //   const productImage = req.files["attachment"][0];
  //   const uploadResult = await FileUploadHelper.uploadToSpaces(productImage);

  //   productFile = uploadResult?.Location;
  //   productFile_key = uploadResult?.Key;
  // }

  // let parsedData: IProduct;
  // try {
  //   parsedData = JSON.parse(req.body.productData);
  //   // eslint-disable-next-line @typescript-eslint/no-unused-vars
  // } catch (error) {
  //   throw new ApiError(
  //     httpStatus.BAD_REQUEST,
  //     "Invalid JSON in 'productData' field"
  //   );
  // }

  const result = await ProductService.updateProduct(
    id,
    data,
    userId
    // parsedData,
    // productFile,
    // productFile_key
  );

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Product updated successfully",
    data: result,
  });
});

const deleteProduct = catchAsync(async (req: Request, res: Response) => {
  await ProductService.deleteProduct(req.params.id);

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Product deleted successfully",
    data: "",
  });
});

export const ProductController = {
  createProduct,
  getAllProducts,
  getSingleProduct,
  updateProduct,
  deleteProduct,
};
