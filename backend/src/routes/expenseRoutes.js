import express from "express";
import {
  createExpense,
  getExpensesByGroup,
  deleteExpense
} from "../controllers/expenseController.js";
import { optionalAuth, requireAuth } from "../middleware/auth.js";
import { requireGroupAccess } from "../middleware/groupAccess.js";

const router = express.Router();

router.post("/", optionalAuth, requireGroupAccess({ allowSharedEditor: true }), createExpense);
router.get("/group/:groupId", optionalAuth, requireGroupAccess(), getExpensesByGroup);
router.delete("/:id", requireAuth, deleteExpense);

export default router;
