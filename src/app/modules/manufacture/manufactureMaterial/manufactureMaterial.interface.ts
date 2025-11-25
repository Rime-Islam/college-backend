export interface IManufactureMaterial {
  _id?: string;
  manufacture_material_name: string;
  manufacture_material_unit: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IManufactureMaterialPayload {
  manufacture_material_name: string;
  manufacture_material_unit: string;
}
