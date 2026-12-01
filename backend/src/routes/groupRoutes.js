import express from "express";
import {
  createGroup,
  getGroups,
  getGroupById,
  deleteGroup,
  getGroupByShareToken,
  regenerateShareLink,
  updateShareSettings
} from "../controllers/groupController.js";
import { requireAuth } from "../middleware/auth.js";
import { requireGroupOwner } from "../middleware/groupAccess.js";

const router = express.Router();

// 1. Create and List
router.post("/", requireAuth, createGroup);
router.get("/", requireAuth, getGroups);

// 2.  SPECIFIC SHARE ROUTES (Must come BEFORE /:id)
router.get("/share/:token", getGroupByShareToken);
router.post("/:id/regenerate-link", requireAuth, requireGroupOwner, regenerateShareLink);
router.patch("/:id/share-settings", requireAuth, requireGroupOwner, updateShareSettings);

// 3. GENERIC ID ROUTES (Must come LAST)
router.get("/:id", requireAuth, requireGroupOwner, getGroupById);
router.delete("/:id", requireAuth, requireGroupOwner, deleteGroup);

export default router;