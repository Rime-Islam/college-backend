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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UserController = void 0;
const http_status_1 = __importDefault(require("http-status"));
const catchAsync_1 = __importDefault(require("../../../../shared/catchAsync"));
const sendResponse_1 = __importDefault(require("../../../../shared/sendResponse"));
const user_service_1 = require("./user.service");
const ApiError_1 = __importDefault(require("../../../../errors/ApiError"));
const config_1 = __importDefault(require("../../../../config"));
const createUser = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const userData = req.body;
    const result = yield user_service_1.UserService.createUser(userData);
    (0, sendResponse_1.default)(res, {
        status_code: http_status_1.default.CREATED,
        success: true,
        message: "User created successfully",
        data: result,
    });
}));
const updateUser = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const userData = req.body;
    if (!req.user) {
        throw new ApiError_1.default(401, "User unauthorized!");
    }
    const result = yield user_service_1.UserService.updateUser(req.user, userData);
    (0, sendResponse_1.default)(res, {
        status_code: http_status_1.default.OK,
        success: true,
        message: "User Update successfully",
        data: result,
    });
}));
const changePassword = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { old_password, new_password } = req.body;
    // check required fields
    if (!old_password || !new_password) {
        throw new ApiError_1.default(400, "Old password and new password are required!");
    }
    if (!req.user) {
        throw new ApiError_1.default(401, "User unauthorized!");
    }
    // call service with correct payload
    const result = yield user_service_1.UserService.changePassword(req.user, {
        old_password,
        new_password,
    });
    (0, sendResponse_1.default)(res, {
        status_code: http_status_1.default.OK,
        success: true,
        message: "Password changed successfully",
        data: result,
    });
}));
const loginUser = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    const { user_phone, user_password } = req.body;
    const result = yield user_service_1.UserService.loginUser(user_phone, user_password);
    res.cookie(config_1.default.token_cookie_key, result.token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    });
    (0, sendResponse_1.default)(res, {
        status_code: http_status_1.default.OK,
        success: true,
        message: "Login successful",
        data: result,
    });
}));
const getUser = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    (0, sendResponse_1.default)(res, {
        status_code: http_status_1.default.OK,
        success: true,
        message: "Fetch successful",
        data: req.user,
    });
}));
const logoutUser = (0, catchAsync_1.default)((req, res) => __awaiter(void 0, void 0, void 0, function* () {
    res.clearCookie(config_1.default.token_cookie_key, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
    });
    (0, sendResponse_1.default)(res, {
        status_code: http_status_1.default.OK,
        success: true,
        message: "Logout successful",
        data: null,
    });
}));
exports.UserController = {
    createUser,
    loginUser,
    getUser,
    updateUser,
    changePassword,
    logoutUser,
};
