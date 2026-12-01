import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, unique: true, required: true },
    password: { type: String }, // For Manual Login
    picture: { type: String },  // For Google Profile Pic
    googleId: { type: String }, // For Google Login

    // 🔐 SECURITY FIELDS (For Manual Login)
    isVerified: { type: Boolean, default: false },
    otp: { type: String },
    otpExpires: { type: Date }
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);