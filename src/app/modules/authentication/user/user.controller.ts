import httpStatus from "http-status";
import catchAsync from "../../../../shared/catchAsync";
import { Request, Response } from "express";
import sendResponse from "../../../../shared/sendResponse";
import { UserService } from "./user.service";
import ApiError from "../../../../errors/ApiError";
import config from "../../../../config";

const createUser = catchAsync(async (req: Request, res: Response) => {
  const userData = req.body;
  const result = await UserService.createUser(userData);

  sendResponse(res, {
    status_code: httpStatus.CREATED,
    success: true,
    message: "User created successfully",
    data: result,
  });
});

const updateUser = catchAsync(async (req: Request, res: Response) => {
  const userData = req.body;

  if (!req.user) {
    throw new ApiError(401, "User unauthorized!");
  }
  const result = await UserService.updateUser(req.user, userData);
  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "User Update successfully",
    data: result,
  });
});
const changePassword = catchAsync(async (req: Request, res: Response) => {
  const { old_password, new_password } = req.body;

  // check required fields
  if (!old_password || !new_password) {
    throw new ApiError(400, "Old password and new password are required!");
  }

  if (!req.user) {
    throw new ApiError(401, "User unauthorized!");
  }

  // call service with correct payload
  const result = await UserService.changePassword(req.user, {
    old_password,
    new_password,
  });

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Password changed successfully",
    data: result,
  });
});

const loginUser = catchAsync(async (req: Request, res: Response) => {
  const { user_phone, user_password } = req.body;

  const result = await UserService.loginUser(user_phone, user_password);

  res.cookie(config.token_cookie_key, result.token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  });

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Login successful",
    data: result,
  });
});

const getUser = catchAsync(async (req: Request, res: Response) => {
  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Fetch successful",
    data: req.user,
  });
});

const logoutUser = catchAsync(async (req: Request, res: Response) => {
  res.clearCookie(config.token_cookie_key, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
  });

  sendResponse(res, {
    status_code: httpStatus.OK,
    success: true,
    message: "Logout successful",
    data: null,
  });
});

export const UserController = {
  createUser,
  loginUser,
  getUser,
  updateUser,
  changePassword,
  logoutUser,
};
