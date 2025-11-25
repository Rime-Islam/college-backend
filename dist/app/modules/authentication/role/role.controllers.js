"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.deleteRole = exports.updateRole = exports.getRoles = exports.createRole = void 0;
const sendResponse_1 = __importDefault(require("../../../../shared/sendResponse"));
const http_status_1 = __importDefault(require("http-status"));
const role_services_1 = require("./role.services");
const ApiError_1 = __importDefault(require("../../../../errors/ApiError"));
// CREATE ROLE
const createRole = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // user must be authenticated
        // if (!req.user || !req.user.id) {
        //   throw new ApiError(401, "Login required!");
        // }
        // req.body.rolePublisherId = req.user.id;
        const result = yield (0, role_services_1.createRoleService)(req.body);
        (0, sendResponse_1.default)(res, {
            success: true,
            message: "Role created",
            data: result,
            status_code: http_status_1.default.OK,
        });
    }
    catch (err) {
        next(err);
    }
});
exports.createRole = createRole;
// GET ALL ROLES
const getRoles = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const result = yield (0, role_services_1.getRolesService)();
        (0, sendResponse_1.default)(res, {
            success: true,
            message: "Roles fetched",
            data: result,
            status_code: http_status_1.default.OK,
        });
    }
    catch (err) {
        next(err);
    }
});
exports.getRoles = getRoles;
// UPDATE ROLE
const updateRole = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // if (!req.user || !req.user.id) {
        //   throw new ApiError(401, "Login required!");
        // }
        const _a = req.body, { _id } = _a, rest = __rest(_a, ["_id"]);
        if (!_id) {
            throw new ApiError_1.default(400, "Role ID (_id) is required!");
        }
        delete rest.role_publisher_id;
        // rest.role_updated_by = req.user.id;
        const result = yield (0, role_services_1.updateRoleService)(_id, rest);
        (0, sendResponse_1.default)(res, {
            success: true,
            message: "Role updated",
            data: result,
            status_code: http_status_1.default.OK,
        });
    }
    catch (err) {
        next(err);
    }
});
exports.updateRole = updateRole;
// DELETE ROLE
const deleteRole = (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { _id } = req.body;
        if (!_id) {
            throw new ApiError_1.default(400, "Role ID (_id) is required!");
        }
        const result = yield (0, role_services_1.deleteRoleService)(_id);
        (0, sendResponse_1.default)(res, {
            success: true,
            message: "Role deleted",
            data: result,
            status_code: http_status_1.default.OK,
        });
    }
    catch (err) {
        next(err);
    }
});
exports.deleteRole = deleteRole;
