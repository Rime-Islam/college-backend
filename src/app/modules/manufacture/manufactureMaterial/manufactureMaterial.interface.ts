export interface IManufactureMaterial {
  _id?: string;
  manufacture_material_name: string;
  material_status: "active" | "inactive";
  average_buying_price?: number;
  manufacture_material_quantity?: number;
  material_quantity_alert?: number;
  manufacture_material_unit: string;
  createdAt?: Date;
  updatedAt?: Date;
}
  //  supplier_id: Types.ObjectId | ISupplier; A | B
  //   buying_price: number; 50 , 80  = 65
  //   manufacture_purchase_quantity: number; 10, 5  = 15
  //  expire_date?: Date;

export interface IManufactureMaterialPayload {
  manufacture_material_name: string;
  manufacture_material_unit: string;
}
