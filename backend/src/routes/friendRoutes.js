import express from "express";
import { createFriend, getFriendsByOwner, deleteFriend } from "../controllers/friendController.js";
import { requireAuth } from "../middleware/auth.js";

const router = express.Router();

router.use(requireAuth);
router.post("/", createFriend);
router.get("/", getFriendsByOwner);
router.delete("/:id", deleteFriend);

export default router;