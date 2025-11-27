import express from "express";
import { ProductController } from "./product.controller";
// import { FileUploadHelper } from "../../../../helpers/fileUploadHelpers";

const router = express.Router();

router.post(
  "/",
  // FileUploadHelper.ImageUpload.fields([{ name: "attachment", maxCount: 1 }]),
  ProductController.createProduct
);
router.get("/", ProductController.getAllProducts);
router.get("/:id", ProductController.getSingleProduct);
router.patch(
  "/:id",
  // FileUploadHelper.ImageUpload.fields([{ name: "attachment", maxCount: 1 }]),
  ProductController.updateProduct
);
// router.delete("/:id", ProductController.deleteProduct);

export const ProductRoutes = router;