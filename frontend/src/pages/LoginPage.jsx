import React, { useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";
import axiosClient from "../api/axiosClient";
import { trackEvent } from "../analytics";
import { GoogleLogin } from "@react-oauth/google";

// 🛑 BLOCK TRASH DOMAINS
const disposableDomains = ["temp-mail.org", "mailinator.com", "yopmail.com", "fake.com", "test.com", "example.com"];

const isValidRealEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!regex.test(email)) return false;
  const domain = email.split("@")[1].toLowerCase();
  return !disposableDomains.includes(domain);
};

const getAuthErrorMessage = (error, fallback) => {
  if (error.response?.data?.message) return error.response.data.message;
  if (!error.response) return "Can’t reach the local SplitDash API. Start the backend and try again.";
  return fallback;
};

const LoginPage = ({ onLoggedIn, onClose }) => {
  // 🔹 STATE: "auth" (Login/Signup) or "verify" (OTP Screen)
  const [step, setStep] = useState("auth");
  const [isLoginMode, setIsLoginMode] = useState(true);

  // Form Data
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleClose = () => {
    if (onClose) onClose();
    else navigate("/");
  };

  // 🔹 1. HANDLE AUTH SUBMIT (Login or Signup Request)
  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!isValidRealEmail(email)) {
      setError("Please enter a valid, real email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }
    if (!isLoginMode && !name.trim()) {
      setError("Please enter your name.");
      return;
    }

    setLoading(true);

    try {
      if (isLoginMode) {
        // --- REAL LOGIN FLOW ---
        // Verify user & password directly
        const res = await axiosClient.post("/auth/login", { email, password });
        trackEvent("login", "auth", "Success");
        if (onLoggedIn) onLoggedIn({ ...res.data.user, token: res.data.token });
      } else {
        // --- REAL SIGNUP FLOW ---
        // Request backend to create temp user & send OTP email
        await axiosClient.post("/auth/signup", { name, email, password });

        setLoading(false);
        setStep("verify"); // <--- SWAP TO OTP SCREEN
        trackEvent("signup_init", "auth", "OTP Sent");
      }
    } catch (err) {
      console.error("Auth Error:", err);
      // Show error from backend (e.g. "User already exists" or "Invalid credentials")
      setError(getAuthErrorMessage(err, "Authentication failed."));
      setLoading(false);
    }
  };

  const handleGoogleError = () => {
    setError("Google sign-in isn't authorized for this local address. Add http://localhost:3000 to your Google OAuth client's authorized JavaScript origins, then restart the frontend.");
  };

  // 🔹 2. HANDLE OTP SUBMIT (Real Verification)
  const handleVerifySubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // --- VERIFY EMAIL FLOW ---
      // Send the code entered by user to the backend
      const res = await axiosClient.post("/auth/verify-email", { email, otp });

      // If backend says OK, it sends back the user & token
      trackEvent("signup_complete", "auth", "Verified");

      if (onLoggedIn) onLoggedIn({ ...res.data.user, token: res.data.token });

    } catch (err) {
      console.error("Verification Error:", err);
      setError(getAuthErrorMessage(err, "Invalid code. Please check your email."));
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credentialResponse) => {
    try {
      const credential = credentialResponse.credential;
      if (!credential) {
        setError("Google sign-in didn’t return a credential. Please try again.");
        return;
      }
      const res = await axiosClient.post("/auth/google", { token: credential });
      trackEvent("login_google", "auth", "Success");
      if (onLoggedIn) onLoggedIn({ ...res.data.user, token: res.data.token });
    } catch (err) {
      console.error("Google Login Error:", err);
      setError(getAuthErrorMessage(err, "Google sign-in failed. Please try again."));
    }
  };

  return (
    <div className="login-overlay">

      <motion.div
        className="login-modal"
        layout
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
      >
        <button onClick={handleClose} style={closeBtnStyle}>✕</button>

        {/* 🔄 STEP 1: LOGIN / SIGNUP FORM */}
        {step === "auth" && (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <h2 style={headerStyle}>{isLoginMode ? "Welcome back" : "Create Account"}</h2>
            <p style={subHeaderStyle}>
              {isLoginMode ? "Login to your dashboard" : "Real email required for verification."}
            </p>

            <div style={{ display: "flex", justifyContent: "center", marginBottom: "25px" }}>
                <GoogleLogin onSuccess={handleGoogleSuccess} onError={handleGoogleError} theme="outline" shape="rectangular" size="large" width="340" />
            </div>

            <div style={dividerStyle}>
                <div style={lineStyle}></div>
                <span style={{ color: "#52525b", fontSize: "0.8rem", fontWeight: "600" }}>OR EMAIL</span>
                <div style={lineStyle}></div>
            </div>

            <form onSubmit={handleAuthSubmit}>
              {!isLoginMode && (
                <div style={{ marginBottom: "15px" }}>
                  <input type="text" placeholder="Full Name" value={name} onChange={(e) => setName(e.target.value)} style={inputStyle} />
                </div>
              )}
              <div style={{ marginBottom: "15px" }}>
                <input type="email" placeholder="Email Address" value={email} onChange={(e) => setEmail(e.target.value)} style={inputStyle} />
              </div>
              <div style={{ marginBottom: "25px" }}>
                <input type="password" placeholder="Password" value={password} onChange={(e) => setPassword(e.target.value)} style={inputStyle} />
              </div>

              {error && <div style={errorStyle}>{error}</div>}

              <button type="submit" disabled={loading} style={buttonStyle}>
                {loading ? "Processing..." : (isLoginMode ? "Sign In" : "Send Verification Code")}
              </button>
            </form>

            <p style={toggleTextStyle}>
              {isLoginMode ? "No account? " : "Have an account? "}
              <button onClick={() => setIsLoginMode(!isLoginMode)} style={linkBtnStyle}>
                {isLoginMode ? "Sign up" : "Log in"}
              </button>
            </p>
          </motion.div>
        )}

        {/* 📧 STEP 2: VERIFICATION SCREEN */}
        {step === "verify" && (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
          >
            {/* Back Arrow SVG */}
            <button onClick={() => setStep("auth")} style={{ ...linkBtnStyle, marginBottom: "20px", display: "flex", alignItems: "center", gap: "8px", fontSize: "0.9rem" }}>
               <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M19 12H5"/><path d="M12 19l-7-7 7-7"/></svg>
               Back to details
            </button>

            <h2 style={headerStyle}>Check your inbox</h2>
            <p style={subHeaderStyle}>
              We sent a 6-digit code to <br/>
              <span style={{color: "var(--ink)", fontWeight: "bold"}}>{email}</span>
            </p>

            <form onSubmit={handleVerifySubmit}>
              <div style={{ marginBottom: "25px" }}>
                <input
                  type="text"
                  placeholder="123456"
                  maxLength="6"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/[^0-9]/g, ''))}
                  style={{ ...inputStyle, textAlign: "center", letterSpacing: "8px", fontSize: "1.5rem", fontWeight: "bold" }}
                />
              </div>

              {error && <div style={errorStyle}>{error}</div>}

              <button type="submit" disabled={loading} style={buttonStyle}>
                {loading ? "Verifying..." : "Verify & Login"}
              </button>
            </form>

            <p style={{ textAlign: "center", marginTop: "20px", color: "#71717a", fontSize: "0.85rem" }}>
              Didn't receive it? <button style={linkBtnStyle}>Resend in 30s</button>
            </p>
          </motion.div>
        )}

      </motion.div>
    </div>
  );
};

// --- STYLES ---
const headerStyle = { color: "var(--ink)", fontSize: "1.8rem", marginBottom: "10px", fontWeight: "600", marginTop: 0 };
const subHeaderStyle = { color: "var(--ink-soft)", marginBottom: "26px", fontSize: "0.85rem", lineHeight: "1.6" };
const inputStyle = { width: "100%", padding: "12px 13px", borderRadius: "8px", background: "#fffefa", border: "1px solid #e4e0d5", color: "#1d3029", fontSize: "0.9rem", outline: "none", boxSizing: "border-box" };
const buttonStyle = { width: "100%", padding: "13px", borderRadius: "8px", background: "#244a3a", color: "#fffefa", fontWeight: "700", fontSize: "0.9rem", border: "1px solid #244a3a", cursor: "pointer", transition: "all 0.2s" };
const closeBtnStyle = { position: "absolute", top: "15px", right: "15px", width: "30px", height: "30px", display: "grid", placeItems: "center", background: "transparent", border: "1px solid #e4e0d5", borderRadius: "7px", color: "#8b8b7d", fontSize: "1rem", cursor: "pointer" };
const dividerStyle = { display: "flex", alignItems: "center", gap: "12px", marginBottom: "22px" };
const lineStyle = { flex: 1, height: "1px", background: "#e4e0d5" };
const errorStyle = { background: "#f3e7df", color: "#984d36", padding: "10px 12px", borderRadius: "8px", marginBottom: "16px", fontSize: "0.78rem", border: "1px solid #e7c8b9" };
const toggleTextStyle = { textAlign: "center", marginTop: "20px", color: "#8b8b7d", fontSize: "0.78rem" };
const linkBtnStyle = { background: "none", border: "none", color: "#244a3a", cursor: "pointer", fontWeight: "800", fontSize: "0.78rem", padding: 0 };

export default LoginPage;