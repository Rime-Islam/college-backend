import { RequestHandler } from "express";
import sendResponse from "../../../../shared/sendResponse";
import httpStatus from "http-status";

import {
  createRoleService,
  getRolesService,
  updateRoleService,
  deleteRoleService,
  getARoleService,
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
// GET ALL ROLES
export const getARole: RequestHandler = async (req, res, next) => {
  try {
    const result = await getARoleService(req.params.id);
    if (!result) {
      throw new ApiError(httpStatus.NOT_FOUND, "No Role found");
    }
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
    if (!req.params || !req.params.id) {
      throw new ApiError(400, "Role ID (_id) is required!");
    }

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { _id, ...rest } = req.body;

    delete rest.role_publisher_id;

    // rest.role_updated_by = req.user.id; //note:role_updated_by is dynamic form cookies

    const result = await updateRoleService(req.params.id, rest);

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
    
    if (!req.params || !req.params.id) {
      throw new ApiError(400, "Role ID (_id) is required!");
    }
    
    const result = await deleteRoleService(req.params.id);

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
