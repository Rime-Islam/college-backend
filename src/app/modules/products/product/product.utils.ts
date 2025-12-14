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



export const generateBarcode = (productId?: string) => {
  if (!productId) return "";

  const hash = Buffer.from(productId).toString('hex');
  const numeric = parseInt(hash, 16).toString().slice(0, 12);
  
  return numeric.padStart(12, '0');
};