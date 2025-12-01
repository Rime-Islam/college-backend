export interface IManufactureMaterial {
  _id?: string;
  manufacture_material_name: string;
  manufacture_material_unit: string;
  average_buying_price?: number;
  manufacture_material_quantity?:  number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IManufactureMaterialPayload {
  manufacture_material_name: string;
  manufacture_material_unit: string;
}
