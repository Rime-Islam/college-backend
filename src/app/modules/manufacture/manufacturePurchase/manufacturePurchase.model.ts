import mongoose, { Schema, Model, Types } from "mongoose";
import { IManufacturePurchase } from "./manufacturePurchase.interface";
 
const ManufacturePurchaseSchema: Schema<IManufacturePurchase> = new Schema(
  {
    supplier_id: {
      type: Types.ObjectId,
      ref: "supplier",
      required: true,
    },
    material_id: {
      type: Types.ObjectId,
      ref: "manufacture_material",
      required: true,
    },
    manufacture_purchase_quantity: {
      type: Number,
      required: true,
    },
    buying_price: {
      type: Number,
      required: true,
    },
    expire_date: {
      type: Date,
    },
  },
  { timestamps: true }
);

ManufacturePurchaseSchema.pre("save", async function (next) {
  const supplierExists = await mongoose.models.Supplier.exists({ _id: this.supplier_id });
  if (!supplierExists) {
    return next(new Error("Invalid supplier_id"));
  }

  const materialExists = await mongoose.models.ManufactureMaterial.exists({ _id: this.material_id });
  if (!materialExists) {
    return next(new Error("Invalid material_id"));
  }

  next();
});



export const ManufacturePurchase: Model<IManufacturePurchase> =
  mongoose.models.ManufacturePurchase ||
  mongoose.model<IManufacturePurchase>("manufacture_purchase", ManufacturePurchaseSchema);
