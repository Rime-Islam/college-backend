"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthenticationRouter = void 0;
const express_1 = __importDefault(require("express"));
const user_route_1 = require("./user/user.route");
const role_routes_1 = require("./role/role.routes");
exports.AuthenticationRouter = express_1.default.Router();
const auth = [
    {
        path: "/role",
        route: role_routes_1.RoleRoutes,
    },
    {
        path: "/users",
        route: user_route_1.UserRoutes,
    },
];
auth.forEach((route) => {
    exports.AuthenticationRouter.use(route.path, route.route);
});
