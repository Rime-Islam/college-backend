import bcrypt from "bcrypt";
import httpStatus from "http-status";
import { IUser } from "./user.interface";
import { UserModel } from "./user.model";
import jwt, { JwtPayload } from "jsonwebtoken";
import ApiError from "../../../../errors/ApiError";
import RoleModel from "../role/role.model";

const createUser = async (data: IUser) => {
  const exist = await RoleModel.findById(data.user_role);
  if (!exist) throw new ApiError(httpStatus.BAD_REQUEST, "Invalid User Role");

  const existingUser = await UserModel.findOne({ user_phone: data.user_phone });

  if (existingUser) {
    throw new ApiError(httpStatus.BAD_REQUEST, "User already exists");
  }

  const newUser = await UserModel.create(data);
  if (!newUser) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Failed to create user");
  }
  return newUser;
};
const getUser = async (user_id: string) => {
  const exist = await UserModel.findById(user_id, {
    user_password: 0,
    user_salary: 0,
  }).populate("user_role", ["role_name"]);
  if (!exist) throw new ApiError(httpStatus.NOT_FOUND, "User Not Fount");

  return exist;
};
const getUserAsAuth = async (user_id: string) => {
  const exist = await UserModel.findById(user_id, {
    user_password: 0,
  }).populate("user_role");
  if (!exist) throw new ApiError(httpStatus.NOT_FOUND, "User Not Fount");

  return exist;
};

const updateUser = async (user: JwtPayload, data: IUser) => {
  const userId = user.id;

  // Just update name and address
  const updatedUser = await UserModel.findByIdAndUpdate(
    userId,
    {
      user_name: data.user_name,
      user_address: data.user_address,
    },

    { new: true, runValidators: true }
  );

  if (!updatedUser) {
    throw new ApiError(httpStatus.BAD_REQUEST, "User not found!");
  }

  return updatedUser;
};

const changePassword = async (
  user: JwtPayload,
  payload: { old_password: string; new_password: string }
) => {
  const { old_password, new_password } = payload;
  const userId = user.id;

  // find user
  const existingUser = await UserModel.findById(userId).select(
    "+user_password"
  );

  if (!existingUser) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found!");
  }

  // compare old password
  const isMatch = await bcrypt.compare(
    old_password,
    existingUser.user_password
  );
  if (!isMatch) {
    throw new ApiError(httpStatus.BAD_REQUEST, "Old password is incorrect");
  }

  existingUser.user_password = new_password;

  await existingUser.save();

  return {
    message: "Password changed successfully",
  };
};

const loginUser = async (phone: string, password: string) => {
  const user = await UserModel.findOne({ user_phone: phone }).populate("user_role");
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, "User not found");
  }

  const isMatch = await bcrypt.compare(password, user.user_password);
  if (!isMatch) {
    throw new ApiError(httpStatus.UNAUTHORIZED, "Invalid credentials");
  }

  const token = jwt.sign(
    {
      id: user._id,
      user_role: user.user_role,
      user_phone: user.user_phone,
    },
    process.env.JWT_SECRET || "SECRET_KEY",
    { expiresIn: "1d" }
  );

  return { user, token };
};
const updateUserRole = async (user_id: string, user_role: string) => {
  const role = await RoleModel.findById(user_role);
  if (!role) throw new ApiError(httpStatus.NOT_FOUND, "Invalid role");

  const updatedUser = await UserModel.findByIdAndUpdate(
    user_id,
    { user_role: role._id },
    { new: true }
  );

  if (!updatedUser) throw new ApiError(httpStatus.NOT_FOUND, "User not found");
};

export const UserService = {
  createUser,
  loginUser,
  updateUser,
  changePassword,
  updateUserRole,
  getUser,
  getUserAsAuth,
};
