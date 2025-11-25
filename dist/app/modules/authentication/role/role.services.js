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
exports.deleteRoleService = exports.updateRoleService = exports.getRolesService = exports.createRoleService = void 0;
const role_model_1 = __importDefault(require("./role.model"));
const createRoleService = (data) => __awaiter(void 0, void 0, void 0, function* () {
    return yield role_model_1.default.create(data);
});
exports.createRoleService = createRoleService;
const getRolesService = () => __awaiter(void 0, void 0, void 0, function* () {
    return yield role_model_1.default.find().sort({ _id: -1 }).select("-__v");
});
exports.getRolesService = getRolesService;
const updateRoleService = (_id, data) => __awaiter(void 0, void 0, void 0, function* () {
    return yield role_model_1.default.updateOne({ _id }, data, { runValidators: true });
});
exports.updateRoleService = updateRoleService;
const deleteRoleService = (_id) => __awaiter(void 0, void 0, void 0, function* () {
    return yield role_model_1.default.deleteOne({ _id });
});
exports.deleteRoleService = deleteRoleService;
