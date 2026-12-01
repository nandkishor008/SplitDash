import express from "express";
import { signup, verifyEmail, login, googleLogin } from "../controllers/authController.js";

const router = express.Router();

// Manual Routes
router.post("/signup", signup);
router.post("/verify-email", verifyEmail);
router.post("/login", login);

// Google Route
router.post("/google", googleLogin);

export default router;