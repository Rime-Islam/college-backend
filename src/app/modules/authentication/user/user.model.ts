import mongoose, { Schema, Document, Model } from "mongoose";
import { IUser } from "./user.interface";
import bcrypt from "bcrypt";

export interface IUserDocument extends Omit<IUser, "_id">, Document {}

const UserSchema: Schema<IUserDocument> = new Schema(
  {
    user_name: {
      type: String,
      required: true,
    },
    user_phone: {
      type: String,
      required: true,
      unique: true,
    },
    user_address: {
      type: String,
    },
    user_salary: { type: Number },
    user_joining_date: { type: Date },
    user_password: {
      type: String,
      required: true,
    },
    user_role: {
      type: Schema.Types.ObjectId,
      ref: "Role",
      required: true,
    },
  },
  { timestamps: true }
);

// Hash password before saving
UserSchema.pre("save", async function (next) {
  if (!this.isModified("user_password")) return next();

  const salt = await bcrypt.genSalt(10);
  this.user_password = await bcrypt.hash(this.user_password, salt);
  next();
});

export const UserModel: Model<IUserDocument> =
  mongoose.models.User || mongoose.model<IUserDocument>("User", UserSchema);
