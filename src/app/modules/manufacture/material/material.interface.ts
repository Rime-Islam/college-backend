export interface IMaterial {
  _id?: string;
  material_name: string;
  material_status: "active" | "inactive";
  material_buying_price?: number;
  material_quantity?: number;
  material_quantity_alert?: number;
  material_id: string;
  material_unit_name: string;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IMaterialPayload {
  material_name: string;
  material_unit_name: string;
}
