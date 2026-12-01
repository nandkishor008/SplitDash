import express from "express";
import {
  getGroupBalances,
  recordPayment
} from "../controllers/balanceController.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";
import { requireGroupAccess } from "../middleware/groupAccess.js";

const router = express.Router();

router.get("/group/:groupId", optionalAuth, requireGroupAccess(), getGroupBalances);

router.post("/payment", requireAuth, requireGroupAccess({ ownerOnly: true }), recordPayment);

export default router;
