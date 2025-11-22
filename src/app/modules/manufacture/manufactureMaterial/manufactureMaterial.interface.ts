export interface IManufactureMaterial {
  _id?: string;
  name: string;
  unit: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IManufactureMaterialPayload {
  name: string;
  unit: string;
}
