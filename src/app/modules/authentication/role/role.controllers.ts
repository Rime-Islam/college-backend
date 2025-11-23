import { RequestHandler } from "express";
import sendResponse from "../../../../shared/sendResponse";
import httpStatus from "http-status";

import {
  createRoleService,
  getRolesService,
  updateRoleService,
  deleteRoleService,
} from "./role.services";

export const createRole: RequestHandler = async (req, res, next) => {
  try {
    const result = await createRoleService(req.body);

    sendResponse(res, {
      success: true,
      message: "Role created",
      data: result,
      statusCode: httpStatus.OK,
    });
  } catch (err) {
    next(err);
  }
};

export const getRoles: RequestHandler = async (req, res, next) => {
  try {
    const result = await getRolesService();
    sendResponse(res, {
      success: true,
      message: "Roles fetched",
      data: result,
      statusCode: httpStatus.FOUND,
    });
  } catch (err) {
    next(err);
  }
};

export const updateRole: RequestHandler = async (req, res, next) => {
  try {
    const { _id, ...rest } = req.body;
    const result = await updateRoleService(_id, rest);

    sendResponse(res, {
      success: true,
      message: "Role updated",
      data: result,
      statusCode: 0,
    });
  } catch (err) {
    next(err);
  }
};

export const deleteRole: RequestHandler = async (req, res, next) => {
  try {
    const { _id } = req.body;
    const result = await deleteRoleService(_id);

    sendResponse(res, {
      success: true,
      message: "Role deleted",
      data: result,
      statusCode: 0,
    });
  } catch (err) {
    next(err);
  }
};
