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
exports.deleteRoleService = exports.updateRoleService = exports.getARoleService = exports.getRolesService = exports.createRoleService = void 0;
const role_model_1 = __importDefault(require("./role.model"));
const user_model_1 = require("../user/user.model");
const ApiError_1 = __importDefault(require("../../../../errors/ApiError"));
const axios_1 = require("axios");
const createRoleService = (data) => __awaiter(void 0, void 0, void 0, function* () {
    return yield role_model_1.default.create(data);
});
exports.createRoleService = createRoleService;
const getRolesService = () => __awaiter(void 0, void 0, void 0, function* () {
    return yield role_model_1.default.find().sort({ _id: -1 }).select("-__v");
});
exports.getRolesService = getRolesService;
const getARoleService = (id) => __awaiter(void 0, void 0, void 0, function* () {
    return yield role_model_1.default.findById(id).select("-__v");
});
exports.getARoleService = getARoleService;
const updateRoleService = (_id, data) => __awaiter(void 0, void 0, void 0, function* () {
    return yield role_model_1.default.updateOne({ _id }, data, { runValidators: true });
});
exports.updateRoleService = updateRoleService;
const deleteRoleService = (_id) => __awaiter(void 0, void 0, void 0, function* () {
    const exist_count = yield user_model_1.UserModel.find({ user_role: _id }).countDocuments();
    if (exist_count > 0) {
        const word = exist_count === 1 ? "user" : "users";
        throw new ApiError_1.default(axios_1.HttpStatusCode.PreconditionFailed, `${exist_count} ${word} are currently assigned to this role — deletion is not permitted.`);
    }
    return yield role_model_1.default.deleteOne({ _id });
});
exports.deleteRoleService = deleteRoleService;
