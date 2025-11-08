import bcrypt from 'bcrypt';
import httpStatus from 'http-status';
import { IUser } from './user.interface';
import { UserModel } from './user.model';
import jwt from 'jsonwebtoken';
import ApiError from '../../../errors/ApiError';

const createUser = async (data: IUser) => {
  const existingUser = await UserModel.findOne({ userPhone: data.userPhone });
  if (existingUser) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'User already exists');
  }

  const newUser = await UserModel.create(data);
  if (!newUser) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Failed to create user');
  }
  return newUser;
};

const loginUser = async (phone: string, password: string) => {
  const user = await UserModel.findOne({ userPhone: phone });
  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }

  const isMatch = await bcrypt.compare(password, user.userPassword);
  if (!isMatch) {
    throw new ApiError(httpStatus.UNAUTHORIZED, 'Invalid credentials');
  }

  // Create JWT token (replace 'SECRET_KEY' with env variable)
  const token = jwt.sign(
    {
      id: user._id,
      role: user.userRole,
      phone: user.userPhone,
    },
    process.env.JWT_SECRET || 'SECRET_KEY',
    { expiresIn: '1d' }
  );

  return { user, token };
};





export const UserService = {
  createUser,
  loginUser,
};