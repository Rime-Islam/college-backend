import { Product } from "./product.model";

export const generateProductId = async (): Promise<string> => {
  const lastProduct = await Product.findOne(
    {
      product_id: { $regex: /^P-\d+$/ }, 
    },
    { product_id: 1 },
    { sort: { createdAt: -1 } }
  );

  if (!lastProduct?.product_id) {
    return "P-000001";
  }

  const numericPart = lastProduct.product_id.split("-")[1];
  const nextNumber = (Number(numericPart) + 1)
    .toString()
    .padStart(6, "0");

  return `P-${nextNumber}`;
};



export const generateBarcode = (
  name: string,
  productId: string,
  unit: string
): string => {
  const cleanName = name.replace(/\s+/g, "").toUpperCase();
  const cleanUnit = unit.replace(/\s+/g, "").toUpperCase();

  return `${cleanName}_${productId}_${cleanUnit}`;
};