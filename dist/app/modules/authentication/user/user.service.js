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
exports.UserService = void 0;
const bcrypt_1 = __importDefault(require("bcrypt"));
const http_status_1 = __importDefault(require("http-status"));
const user_model_1 = require("./user.model");
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const ApiError_1 = __importDefault(require("../../../../errors/ApiError"));
const role_model_1 = __importDefault(require("../role/role.model"));
const createUser = (data) => __awaiter(void 0, void 0, void 0, function* () {
    const exist = yield role_model_1.default.findById(data.user_role);
    if (!exist)
        throw new ApiError_1.default(http_status_1.default.BAD_REQUEST, "Invalid User Role");
    const existingUser = yield user_model_1.UserModel.findOne({ user_phone: data.user_phone });
    if (existingUser) {
        throw new ApiError_1.default(http_status_1.default.BAD_REQUEST, "User already exists");
    }
    const newUser = yield user_model_1.UserModel.create(data);
    if (!newUser) {
        throw new ApiError_1.default(http_status_1.default.BAD_REQUEST, "Failed to create user");
    }
    return newUser;
});
const getUser = (user_id) => __awaiter(void 0, void 0, void 0, function* () {
    const exist = yield user_model_1.UserModel.findById(user_id, {
        user_password: 0,
        user_salary: 0,
    }).populate("user_role", ["role_name"]);
    if (!exist)
        throw new ApiError_1.default(http_status_1.default.NOT_FOUND, "User Not Fount");
    return exist;
});
const getUserAsAuth = (user_id) => __awaiter(void 0, void 0, void 0, function* () {
    const exist = yield user_model_1.UserModel.findById(user_id, {
        user_password: 0,
    }).populate("user_role");
    if (!exist)
        throw new ApiError_1.default(http_status_1.default.NOT_FOUND, "User Not Fount");
    return exist;
});
const updateUser = (user, data) => __awaiter(void 0, void 0, void 0, function* () {
    const userId = user.id;
    // Just update name and address
    const updatedUser = yield user_model_1.UserModel.findByIdAndUpdate(userId, {
        user_name: data.user_name,
        user_address: data.user_address,
    }, { new: true, runValidators: true });
    if (!updatedUser) {
        throw new ApiError_1.default(http_status_1.default.BAD_REQUEST, "User not found!");
    }
    return updatedUser;
});
const changePassword = (user, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const { old_password, new_password } = payload;
    const userId = user.id;
    // find user
    const existingUser = yield user_model_1.UserModel.findById(userId).select("+user_password");
    if (!existingUser) {
        throw new ApiError_1.default(http_status_1.default.NOT_FOUND, "User not found!");
    }
    // compare old password
    const isMatch = yield bcrypt_1.default.compare(old_password, existingUser.user_password);
    if (!isMatch) {
        throw new ApiError_1.default(http_status_1.default.BAD_REQUEST, "Old password is incorrect");
    }
    existingUser.user_password = new_password;
    yield existingUser.save();
    return {
        message: "Password changed successfully",
    };
});
const loginUser = (phone, password) => __awaiter(void 0, void 0, void 0, function* () {
    const user = yield user_model_1.UserModel.findOne({ user_phone: phone });
    if (!user) {
        throw new ApiError_1.default(http_status_1.default.NOT_FOUND, "User not found");
    }
    const isMatch = yield bcrypt_1.default.compare(password, user.user_password);
    if (!isMatch) {
        throw new ApiError_1.default(http_status_1.default.UNAUTHORIZED, "Invalid credentials");
    }
    const token = jsonwebtoken_1.default.sign({
        id: user._id,
        user_role: user.user_role,
        user_phone: user.user_phone,
    }, process.env.JWT_SECRET || "SECRET_KEY", { expiresIn: "1d" });
    return { user, token };
});
const updateUserRole = (user_id, user_role) => __awaiter(void 0, void 0, void 0, function* () {
    const role = yield role_model_1.default.findById(user_role);
    if (!role)
        throw new ApiError_1.default(http_status_1.default.NOT_FOUND, "Invalid role");
    const updatedUser = yield user_model_1.UserModel.findByIdAndUpdate(user_id, { user_role: role._id }, { new: true });
    if (!updatedUser)
        throw new ApiError_1.default(http_status_1.default.NOT_FOUND, "User not found");
});
exports.UserService = {
    createUser,
    loginUser,
    updateUser,
    changePassword,
    updateUserRole,
    getUser,
    getUserAsAuth,
};
