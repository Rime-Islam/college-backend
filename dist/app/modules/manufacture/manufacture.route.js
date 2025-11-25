"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ManufactureRouter = void 0;
const express_1 = __importDefault(require("express"));
const manufactureMaterial_route_1 = require("./manufactureMaterial/manufactureMaterial.route");
const manufacturePurchase_route_1 = require("./manufacturePurchase/manufacturePurchase.route");
exports.ManufactureRouter = express_1.default.Router();
const manufacture = [
    {
        path: '/materials',
        route: manufactureMaterial_route_1.manufactureMaterialRoutes,
    }, {
        path: '/purchases',
        route: manufacturePurchase_route_1.manufacturePurchaseRoutes,
    },
];
manufacture.forEach((route) => {
    exports.ManufactureRouter.use(route.path, route.route);
});
