import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import nodemailer from "nodemailer";
import { OAuth2Client } from "google-auth-library";
import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

// 📧 EMAIL CONFIG (For Manual Signup)
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// 🌍 GOOGLE CLIENT CONFIG (For Google Login)
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

// 🔹 1. MANUAL SIGNUP: Send Verification Code
export const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
      return res.status(503).json({
        message: "Email verification isn't configured on this local backend. Set EMAIL_USER and EMAIL_PASS in backend/.env."
      });
    }

    let user = await User.findOne({ email });
    if (user && user.isVerified) {
      return res.status(400).json({ message: "User already exists. Please login." });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    if (user) {
      // Update unverified user
      user.name = name;
      user.password = hashedPassword;
      user.otp = otp;
      user.otpExpires = otpExpires;
      await user.save();
    } else {
      // Create new user
      await User.create({
        name, email, password: hashedPassword, otp, otpExpires, isVerified: false
      });
    }

    // Send Email
    await transporter.sendMail({
      from: '"SplitDash Security" <no-reply@splitdash.com>',
      to: email,
      subject: "Your Verification Code",
      html: `<h3>Your code is: <span style="color:green">${otp}</span></h3>`
    });

    res.status(200).json({ message: "OTP sent to email." });
  } catch (err) {
    console.error("Signup or verification email failed:", err);
    res.status(500).json({ message: "Could not start signup or send the verification email. Check the local email settings." });
  }
};

// 🔹 2. VERIFY EMAIL (Manual Flow)
export const verifyEmail = async (req, res) => {
  try {
    const { email, otp } = req.body;
    const user = await User.findOne({ email });

    if (!user || user.otp !== otp || user.otpExpires < Date.now()) {
      return res.status(400).json({ message: "Invalid or expired code" });
    }

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpires = undefined;
    await user.save();

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, user });
  } catch (err) {
    res.status(500).json({ message: "Verification Failed" });
  }
};

// 🔹 3. MANUAL LOGIN (Secure Generic Error)
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });

    // 1. User not found? -> Return generic "Authentication failed."
    if (!user) {
      return res.status(400).json({ message: "Authentication failed." });
    }

    // 2. Account not verified? -> This is specific, so we keep it.
    if (!user.isVerified) {
      return res.status(400).json({ message: "Account not verified. Please signup again." });
    }

    // 3. Wrong Password? -> Return generic "Authentication failed."
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Authentication failed." });
    }

    // Success
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, user });

  } catch (err) {
    res.status(500).json({ message: "Login Server Error" });
  }
};

// 🔹 4. GOOGLE LOGIN (The "Magic" Link)
export const googleLogin = async (req, res) => {
  if (!process.env.GOOGLE_CLIENT_ID) {
    return res.status(503).json({ message: "Google sign-in isn't configured on the local backend." });
  }
  if (!process.env.JWT_SECRET) {
    return res.status(503).json({ message: "Google sign-in can't continue because JWT_SECRET is missing from backend/.env." });
  }
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: "Google sign-in can't continue because MongoDB isn't connected. Check MONGO_URI and start the local database." });
  }

  const { token } = req.body;
  if (typeof token !== "string" || !token) {
    return res.status(400).json({ message: "Google didn't provide a sign-in credential." });
  }

  let payload;
  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    payload = ticket.getPayload();
  } catch (error) {
    console.error("Google credential verification failed:", error.message);
    return res.status(401).json({
      message: "Google couldn't verify this sign-in. Check that the frontend and backend use the same client ID."
    });
  }

  if (!payload?.email || payload.email_verified !== true || !payload.sub) {
    return res.status(401).json({ message: "Google didn't return a verified account." });
  }

  try {
    const { name, email, picture, sub: googleId } = payload;
    let user = await User.findOne({ email });

    if (user) {
      // If user exists, link Google ID if missing
      if (!user.googleId) {
        user.googleId = googleId;
        user.picture = picture;
        // If they verify via Google, they are verified!
        user.isVerified = true;
        await user.save();
      }
    } else {
      // Create new Google User (Auto-Verified)
      user = await User.create({
        name,
        email,
        picture,
        googleId,
        isVerified: true
      });
    }

    const jwtToken = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({ token: jwtToken, user });

  } catch (err) {
    console.error("Google sign-in could not be completed:", err);
    if (err.code === 11000) {
      return res.status(409).json({ message: "An account with this Google email already exists. Try signing in with your email and password." });
    }
    return res.status(500).json({
      message: "Google verified your account, but account setup failed. Check the backend terminal for the MongoDB or JWT error."
    });
  }
};