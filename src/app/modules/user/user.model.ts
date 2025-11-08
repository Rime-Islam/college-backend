/* eslint-disable @typescript-eslint/no-this-alias */
import mongoose, { Schema, Document, Model } from "mongoose";
import { IUser } from "./user.interface";
import bcrypt from 'bcrypt';

export interface IUserDocument extends Omit<IUser, "_id">, Document { }


const UserSchema: Schema<IUserDocument> = new Schema(
    {
        userName: {
            type: String,
            required: true,
        },
        userPhone: {
            type: String,
            required: true,
            unique: true,
        },
        userPassword: {
            type: String,
            required: true,
        },
        userRole: {
            type: String,
            enum: ["admin", "manager"],
            required: true,
        },
    },
    { timestamps: true }
);

// Hash password before saving
UserSchema.pre("save", async function (next) {
    if (!this.isModified("userPassword")) return next();

    const salt = await bcrypt.genSalt(10);
    this.userPassword = await bcrypt.hash(this.userPassword, salt);
    next();
});

export const UserModel: Model<IUserDocument> =
    mongoose.models.User || mongoose.model<IUserDocument>("User", UserSchema);