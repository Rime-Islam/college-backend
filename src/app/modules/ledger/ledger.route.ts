import express from "express";
import { LedgerController } from "./ledger.controller";

const router = express.Router();
 
router.get("/", LedgerController.getAllLedgers);
 
router.get("/:id", LedgerController.getSingleLedger);
 
router.delete("/:id", LedgerController.deleteLedger); 

export const LedgerRoutes = router;
