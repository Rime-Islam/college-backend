export const generateProductId = (product_name: string): string => {
  const namePart = product_name.substring(0, 4).toUpperCase();
  console.log(namePart, 'id name')

  const randomPart = Math.floor(100 + Math.random() * 900).toString(); 
  const now = new Date();
  const day = now.getDate().toString().padStart(2, "0");
  const month = (now.getMonth() + 1).toString().padStart(2, "0");
  const datePart = `${day}${month}`; 

  return `${namePart}${randomPart}${datePart}`;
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