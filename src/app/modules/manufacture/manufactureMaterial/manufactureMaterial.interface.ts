export interface IMaterial {
  _id?: string;
  name: string;
  unit: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IMaterialPayload {
  name: string;
  unit: string;
}
