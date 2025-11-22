import mongoose, { Schema, Model, Types } from "mongoose";
import { IManufacturePurchase } from "./manufacturePurchase.interface";
 
const ManufacturePurchaseSchema: Schema<IManufacturePurchase> = new Schema(
  {
    supplierId: {
      type: Types.ObjectId,
      ref: "Supplier",
      required: true,
    },
    materialId: {
      type: Types.ObjectId,
      ref: "ManufactureMaterial",
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
    },
    buyingPrice: {
      type: Number,
      required: true,
    },
    expireDate: {
      type: Date,
    },
  },
  { timestamps: true }
);

ManufacturePurchaseSchema.pre("save", async function (next) {
  const supplierExists = await mongoose.models.Supplier.exists({ _id: this.supplierId });
  if (!supplierExists) {
    return next(new Error("Invalid supplierId"));
  }

  const materialExists = await mongoose.models.ManufactureMaterial.exists({ _id: this.materialId });
  if (!materialExists) {
    return next(new Error("Invalid materialId"));
  }

  next();
});



export const ManufacturePurchase: Model<IManufacturePurchase> =
  mongoose.models.ManufacturePurchase ||
  mongoose.model<IManufacturePurchase>("ManufacturePurchase", ManufacturePurchaseSchema);
