import express from "express";
import { UserRoutes } from "./user/user.route";
import { RoleRoutes } from "./role/role.routes";
export const AuthenticationRouter = express.Router();
const auth = [
  {
    path: "/role",
    route: RoleRoutes,
  },
  {
    path: "/users",
    route: UserRoutes,
  },
];
auth.forEach((route) => {
  AuthenticationRouter.use(route.path, route.route);
});
