export interface IManufactureMaterial {
  _id?: string;
  manufacture_material_name: string;
  manufacture_material_unit: string;


  //  supplier_id: Types.ObjectId | ISupplier; A | B
  
  //   buying_price: number; 50 , 80  = 65
  //   manufacture_purchase_quantity: number; 10, 5  = 15
  //  expire_date?: Date;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface IManufactureMaterialPayload {
  manufacture_material_name: string;
  manufacture_material_unit: string;
}
