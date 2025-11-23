import RoleModel from "./role.model";
import { IRoleInterface } from "./role.interface";

export const createRoleService = async (data: IRoleInterface) => {
  return await RoleModel.create(data);
};

export const getRolesService = async () => {
 
  return await RoleModel.find().sort({ _id: -1 }).select("-__v");
};

export const updateRoleService = async (
  _id: string,
  data: Partial<IRoleInterface>
) => {
  return await RoleModel.updateOne({ _id }, data, { runValidators: true });
};

export const deleteRoleService = async (_id: string) => {
  return await RoleModel.deleteOne({ _id });
};
