import { ObjectId } from "mongoose";

export interface IUser {
    _id?: ObjectId;
    userName: string;
    userPhone: string;
    userPassword: string;
    userRole: 'admin' | 'manager';
}