import { Material } from "./material.model";

export const generateMaterialId = async (): Promise<string> => {
  const lastMaterial = await Material.findOne(
    {},
    {},
    { sort: { material_id: -1 } } 
  );

  if (!lastMaterial || !lastMaterial.material_id) {
    return "M-000001";
  }

  const numericPart = lastMaterial.material_id.replace("M-", "");

  const nextNumber = (parseInt(numericPart, 6) + 1)
    .toString()
    .padStart(6, "0");

  return `M-${nextNumber}`;
};
