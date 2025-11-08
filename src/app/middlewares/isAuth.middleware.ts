import httpStatus from 'http-status';

import { NextFunction, Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import config from '../../config';
import ApiError from '../../errors/ApiError';
import sendResponse from '../../shared/sendResponse';
import { User } from '../modules/entity/users/user.model';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    export interface Request {
      user: {
        _id: mongoose.Types.ObjectId;
        userId: string;
        userName: string;
        role: string;
        department: { _id: string; title: string}
      };
    }
  }
}

export const isAuth =
  (...requiredRoles: string[]) =>
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Get token from different possible sources
      let authToken =
        req?.cookies?.refreshToken ||
        req?.headers?.authorization?.split(' ')[1];

      // If not found in cookies or auth header, try parsing from cookie string
      if (!authToken && req?.headers?.cookie) {
        const cookies = req.headers.cookie.split(';').reduce(
          (acc, cookie) => {
            const [name, value] = cookie.trim().split('=');
            acc[name] = value;
            return acc;
          },
          {} as Record<string, string>,
        );

        authToken = cookies['refreshToken'];
      }

      // console.log(authToken, 'authToken from isAuth');

      if (!authToken) {
        return sendResponse(res, {
          statusCode: httpStatus.BAD_REQUEST,
          success: false,
          message: 'Authorization token not found!',
          data: null,
        });
      }

      // Verify the token
      const payload = jwt.verify(authToken, config.JWT.secret) as {
        userId: string;
        role: string;
        teacherId?: string;
        studentId?: string;
        discipline?: string;
        department?: { _id: string; title: string };
      };
      // console.log(payload)

      const user = await User.findOne({ userId: payload.userId });
      //  console.log(user)
      if (!user) {
        return sendResponse(res, {
          statusCode: httpStatus.BAD_REQUEST,
          success: false,
          message: 'User not found!',
          data: null,
        });
      }

      if (requiredRoles.length && !requiredRoles.includes(user.role)) {
        //  console.log(requiredRoles)
        throw new ApiError(
          httpStatus.FORBIDDEN,
          'Forbidden Or UnAuthorized to access this resource',
        );
      }

      req.user = {
        _id: user._id,
        userId: user.userId,
        userName: user.name,
        role: user.role,
        department: payload?.department ?? { _id: '', title: '' },
      };
      // console.log(req.user)
      next();
    } catch (error) {
      // Handle specific JWT errors
      if (error instanceof jwt.JsonWebTokenError) {
        return sendResponse(res, {
          statusCode: httpStatus.UNAUTHORIZED,
          success: false,
          message: 'Invalid token',
          data: null,
        });
      }
      if (error instanceof jwt.TokenExpiredError) {
        return sendResponse(res, {
          statusCode: httpStatus.UNAUTHORIZED,
          success: false,
          message: 'Token expired',
          data: null,
        });
      }
      next(error);
    }
  };
