import mongoose, { Schema, Document, Model } from "mongoose";
import { IOrder, orderProduct } from "./order.interface";

export interface IOrderDocument extends Omit<IOrder, "_id">, Document {}

const OrderProductSchema: Schema<orderProduct> = new Schema(
  {
    product_name: {
      type: String,
      required: true,
    },
    product_price: {
      type: Number,
      required: true,
    },
    product_unit_name: {
      type: String,
      required: true,
    },
    product_quantity: {
      type: Number,
      required: true,
    },
    discount_percentage: {
      type: Number,
    },
    discount_amount: {
      type: Number,
    },
    vat_percentage: {
      type: Number,
    },
    total_price: {
      type: Number,
      required: true,
    },
  },
  { _id: false }
);

//! ----------------------------------------Main order schema-----------------------------------------
const OrderSchema: Schema<IOrderDocument> = new Schema(
  {
    order_id: {
      type: String,
      required: true,
      unique: true,
    },

    order_products: {
      type: [OrderProductSchema],
      required: true,
    },

    order_status: {
      type: String,
      enum: ["pending", "completed", "canceled"],
      default: "completed",
    },

    discount_percentage: { type: Number },
    discount_amount: { type: Number },
    vat_percentage: { type: Number },

    payment_status: {
      type: String,
      enum: ["paid", "unpaid", "partial"],
      default: "paid",
    },

    payment_method: {
      type: String,
      enum: ["cash", "card", "mobile_banking", "other"],
      default: "cash",
    },

    sub_total: {
      type: Number,
      required: true,
    },

    grand_total: {
      type: Number,
      required: true,
    },
    customer_name: {
      type: String,
      required: true,
    },
    customer_phone: {
      type: String,
      required: true,
    },
    customer_address: {
      type: String,
    },
    dealer_name: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

export const OrderModel: Model<IOrderDocument> =
  mongoose.models.Order || mongoose.model<IOrderDocument>("Order", OrderSchema);
