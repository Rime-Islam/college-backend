import mongoose, { Schema, Document, Model } from "mongoose";
import { IOrder, orderProduct } from "./order.interface";

export interface IOrderDocument extends Omit<IOrder, "_id">, Document {}

const OrderProductSchema: Schema<orderProduct> = new Schema(
  {
    productName: {
      type: String,
      required: true,
    },
    productPrice: {
      type: Number,
      required: true,
    },
    unitName: {
      type: String,
      required: true,
    },
    productQuantity: {
      type: Number,
      required: true,
    },
    discountPercentage: {
      type: Number,
    },
    discountAmount: {
      type: Number,
    },
    vatPercentage: {
      type: Number,
    },
    totalPrice: {
      type: Number,
      required: true,
    },
  },
  { _id: false }
);

//! ----------------------------------------Main order schema-----------------------------------------
const OrderSchema: Schema<IOrderDocument> = new Schema(
  {
    orderId: {
      type: String,
      required: true,
      unique: true,
    },

    orderProducts: {
      type: [OrderProductSchema],
      required: true,
    },

    orderStatus: {
      type: String,
      enum: ["pending", "completed", "canceled"],
      default: "completed",
    },

    discountPercentage: { type: Number },
    discountAmount: { type: Number },
    vatPercentage: { type: Number },

    paymentStatus: {
      type: String,
      enum: ["paid", "unpaid", "partial"],
      default: "paid",
    },

    paymentMethod: {
      type: String,
      enum: ["cash", "card", "mobile_banking", "other"],
      default: "cash",
    },

    subTotal: {
      type: Number,
      required: true,
    },

    grandTotal: {
      type: Number,
      required: true,
    },
    customerName: {
      type: String,
      required: true,
    },
    customerPhone: {
      type: String,
      required: true,
    },
    customerAddress: {
      type: String,
    },
    dealerName: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

export const OrderModel: Model<IOrderDocument> =
  mongoose.models.Order || mongoose.model<IOrderDocument>("Order", OrderSchema);
