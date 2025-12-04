import express from "express";
import { ProductController } from "./product.controller";
import { verifyToken } from "../../../../helpers/verify.token";
// import { FileUploadHelper } from "../../../../helpers/fileUploadHelpers";

const router = express.Router();

router.post(
  "/",
  // FileUploadHelper.ImageUpload.fields([{ name: "attachment", maxCount: 1 }]),
  verifyToken("material_create"),
  ProductController.createProduct
);
router.get("/", ProductController.getAllProducts);
router.get("/:id", ProductController.getSingleProduct);
router.patch(
  "/:id",
  verifyToken("material_create"),
  // FileUploadHelper.ImageUpload.fields([{ name: "attachment", maxCount: 1 }]),
  ProductController.updateProduct
);
// router.delete("/:id", ProductController.deleteProduct);

export const ProductRoutes = router;
