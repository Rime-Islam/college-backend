import { Types } from "mongoose";

export interface ICustomer {
  _id?: Types.ObjectId;
  customer_name: string;
  organization_name: string;
  customer_phone: string;
  customer_address?: string;
  customer_balance?: number;
  customer_status: "active" | "inactive";
  customer_created_by: Types.ObjectId;
  customer_updated_by?: Types.ObjectId;
  createdAt?: Date;
  updateAt?: Date;
}
// balance boshbe