"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LedgerRoutes = void 0;
const express_1 = __importDefault(require("express"));
const ledger_controller_1 = require("./ledger.controller");
const router = express_1.default.Router();
router.get("/", ledger_controller_1.LedgerController.getAllLedgers);
router.get("/:id", ledger_controller_1.LedgerController.getSingleLedger);
router.delete("/:id", ledger_controller_1.LedgerController.deleteLedger);
exports.LedgerRoutes = router;
