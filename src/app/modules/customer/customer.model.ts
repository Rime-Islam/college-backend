import { Schema, model } from "mongoose";
import { ICustomer } from "./customer.interface";
import ApiError from "../../../errors/ApiError";
import httpStatus from "http-status";

const customerSchema = new Schema<ICustomer>(
  {
    customer_name: { type: String, required: true, trim: true },
    customer_phone: { type: String, required: true, trim: true },
    customer_address: { type: String},
    organization_name: { type: String},
    customer_balance: { type:Number},
    // customer_id: { type: String, unique: true }, // auto middleware e generate hobe
    customer_status: {
      type: String,
      enum: ["active", "inactive"],
      default: "active",
    },

    customer_created_by: { type: Schema.Types.ObjectId, required: true },
    customer_updated_by: { type: Schema.Types.ObjectId },
  },
  { timestamps: true }
);

const genCustomerId = () =>
  `CST-${Math.floor(1000000 + Math.random() * 9000000)}`;

customerSchema.pre("save", async function (next) {
  const hasPhone = !!this.customer_phone;

  //  no phone means no customer
  if (!hasPhone) {
    return next(
      new ApiError(httpStatus.BAD_REQUEST, "Phone number is required")
    );
  }

  const exists = await CustomerModel.findOne({
    customer_phone: this.customer_phone,
    _id: { $ne: this._id },
  });

  if (exists && exists.customer_id) {
    return next();
  }

  let newId = genCustomerId();

  let idExists = await CustomerModel.findOne({ customer_id: newId });

  while (idExists) {
    newId = genCustomerId();
    idExists = await CustomerModel.findOne({ customer_id: newId });
  }

  this.customer_id = newId;
  return next();
});

export const CustomerModel = model<ICustomer>("Customer", customerSchema);
