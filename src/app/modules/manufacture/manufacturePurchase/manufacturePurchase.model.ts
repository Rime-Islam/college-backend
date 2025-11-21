import mongoose, { Schema, Model, Types } from "mongoose";
import { IPurchase } from "./manufacturePurchase.interface";
 
const PurchaseSchema: Schema<IPurchase> = new Schema(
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

PurchaseSchema.pre("save", async function (next) {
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



export const ManufacturePurchase: Model<IPurchase> =
  mongoose.models.ManufacturePurchase ||
  mongoose.model<IPurchase>("ManufacturePurchase", PurchaseSchema);
