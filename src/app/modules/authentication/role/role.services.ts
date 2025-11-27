import RoleModel from "./role.model";
import { IRoleInterface } from "./role.interface";
import { UserModel } from "../user/user.model";
import ApiError from "../../../../errors/ApiError";
import { HttpStatusCode } from "axios";

export const createRoleService = async (data: IRoleInterface) => {
  return await RoleModel.create(data);
};

export const getRolesService = async () => {
  return await RoleModel.find().sort({ _id: -1 }).select("-__v");
};

export const getARoleService = async (id: string) => {
  return await RoleModel.findById(id).select("-__v");
};

export const updateRoleService = async (
  _id: string,
  data: Partial<IRoleInterface>
) => {
  return await RoleModel.updateOne({ _id }, data, { runValidators: true });
};

export const deleteRoleService = async (_id: string) => {
  const exist_count = await UserModel.find({ user_role: _id }).countDocuments();
if (exist_count > 0) {
  const word = exist_count === 1 ? "user" : "users";
  throw new ApiError(
    HttpStatusCode.PreconditionFailed,
    `${exist_count} ${word} are currently assigned to this role — deletion is not permitted.`
  );
}

  return await RoleModel.deleteOne({ _id });
};
