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
exports.verifyToken = void 0;
const ApiError_1 = __importDefault(require("../errors/ApiError"));
const jwtHelpers_1 = require("./jwtHelpers");
const user_model_1 = require("../app/modules/authentication/user/user.model");
const verifyToken = (permission) => {
    return (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
        try {
            const token = req.cookies.auth_token;
            if (!token)
                throw new ApiError_1.default(401, "Login required!");
            if (!permission)
                throw new ApiError_1.default(400, "Permission required!");
            // decode token → { id }
            const decoded = yield jwtHelpers_1.jwtHelpers.decodeToken(token);
            const userId = decoded === null || decoded === void 0 ? void 0 : decoded.id;
            if (!userId)
                throw new ApiError_1.default(401, "Invalid token!");
            // if permission self assign on getUser or get my profile route, no need to check permission
            if (permission === "self") {
                const user = yield user_model_1.UserModel.findById(userId).select([
                    "-user_password",
                    "-user_pole",
                    "-__v",
                ]);
                if (!user)
                    throw new ApiError_1.default(401, "User unauthorized!");
                req.user = user;
                return next();
            }
            // ROLE CHECK
            const user = yield user_model_1.UserModel.findById(userId)
                .populate("user_role")
                .select("-user_password");
            if (!user)
                throw new ApiError_1.default(401, "User not found!");
            const roleDoc = user.user_role;
            const roleData = typeof (roleDoc === null || roleDoc === void 0 ? void 0 : roleDoc.toObject) === "function"
                ? roleDoc.toObject()
                : roleDoc;
            if (!roleData) {
                throw new ApiError_1.default(401, "User unauthorized!");
            }
            if (!(roleData === null || roleData === void 0 ? void 0 : roleData[permission])) {
                throw new ApiError_1.default(403, "Permission denied!");
            }
            req.user = decoded;
            next();
        }
        catch (error) {
            next(error);
        }
    });
};
exports.verifyToken = verifyToken;
