import { RequestHandler } from "express";
import sendResponse from "../../../../shared/sendResponse";
import httpStatus from "http-status";

import {
  createRoleService,
  getRolesService,
  updateRoleService,
  deleteRoleService,
} from "./role.services";
import ApiError from "../../../../errors/ApiError";

// CREATE ROLE
export const createRole: RequestHandler = async (req, res, next) => {
  try {
    // user must be authenticated
    // if (!req.user || !req.user.id) {
    //   throw new ApiError(401, "Login required!");
    // }

    // req.body.rolePublisherId = req.user.id;

    const result = await createRoleService(req.body);

    sendResponse(res, {
      success: true,
      message: "Role created",
      data: result,
      status_code: httpStatus.OK,
    });
  } catch (err) {
    next(err);
  }
};

// GET ALL ROLES
export const getRoles: RequestHandler = async (req, res, next) => {
  try {
    const result = await getRolesService();

    sendResponse(res, {
      success: true,
      message: "Roles fetched",
      data: result,
      status_code: httpStatus.OK,
    });
  } catch (err) {
    next(err);
  }
};

// UPDATE ROLE
export const updateRole: RequestHandler = async (req, res, next) => {
  try {
    // if (!req.user || !req.user.id) {
    //   throw new ApiError(401, "Login required!");
    // }

    const { _id, ...rest } = req.body;

    if (!_id) {
      throw new ApiError(400, "Role ID (_id) is required!");
    }

    delete rest.role_publisher_id;

    // rest.role_updated_by = req.user.id;

    const result = await updateRoleService(_id, rest);

    sendResponse(res, {
      success: true,
      message: "Role updated",
      data: result,
      status_code: httpStatus.OK,
    });
  } catch (err) {
    next(err);
  }
};

// DELETE ROLE
export const deleteRole: RequestHandler = async (req, res, next) => {
  try {
    const { _id } = req.body;

    if (!_id) {
      throw new ApiError(400, "Role ID (_id) is required!");
    }

    const result = await deleteRoleService(_id);

    sendResponse(res, {
      success: true,
      message: "Role deleted",
      data: result,
      status_code: httpStatus.OK,
    });
  } catch (err) {
    next(err);
  }
};
