import express from "express";
import { ProductController } from "./product.controller";
import { verifyToken } from "../../../../helpers/verify.token";
import { FileUploadHelper } from "../../../../helpers/fileUploadHelpers";

const router = express.Router();

router.post(
  "/",
  FileUploadHelper.ImageUpload.fields([{ name: "attachment", maxCount: 1 }]),
  verifyToken("material_create"),
  ProductController.createProduct
);
router.get("/", ProductController.getAllProducts);
router.get("/active", ProductController.getAllActiveProducts);

router.get("/production", ProductController.getAllProductsForProduction);

export const ProductRoutes = router;
