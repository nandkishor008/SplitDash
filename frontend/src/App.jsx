import React, { useState, useEffect } from "react";
import "./styles.css";
import { Routes, Route, useNavigate, Navigate, useLocation } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async"; 

// Pages
import LoginPage from "./pages/LoginPage";
import DashboardPage from "./pages/DashboardPage";
import LandingPage from "./pages/LandingPage";
import SharedGroupPage from "./pages/SharedGroupPage";
import DemoDashboardPage from "./pages/DemoDashboardPage";

// Public Pages
import AboutPage from "./pages/public/AboutPage";      
import HowItWorksPage from "./pages/public/HowItWorksPage";
import BlogPage from "./pages/public/BlogPage";

import { trackEvent, trackPage } from "./analytics";

const STORAGE_KEY = "splitdash_owner";


const ScrollToTop = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    
    if (pathname !== "/login") {
      window.scrollTo(0, 0);
    }
  }, [pathname]);
  return null;
};

const App = () => {
  const [owner, setOwner] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        setOwner(JSON.parse(stored));
      }
    } catch (e) {
      console.error("Failed to read owner", e);
    }
  }, []);

  useEffect(() => {
     if (window.location.pathname) {
        trackPage(window.location.pathname);
     }
  }, [navigate]);

  const handleLogin = (user) => {
    setOwner(user);
    trackEvent("signup", "auth", "User signed up");
    trackPage("dashboard");
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
    navigate("/dashboard");
  };

  const handleLogout = () => {
    trackEvent("logout", "auth", "User logged out");
    setOwner(null);
    localStorage.removeItem(STORAGE_KEY);
    trackPage("landing");
    navigate("/");
  };

  return (
    <HelmetProvider>
      <ScrollToTop />
      
      <Routes>

        <Route path="/" element={!owner ? <LandingPage /> : <Navigate to="/dashboard" />} />
        <Route path="/login" element={
          !owner ? (
            <>
              <LandingPage /> 
              <LoginPage onLoggedIn={handleLogin} onClose={() => navigate("/")} />
            </>
          ) : (
            <Navigate to="/dashboard" />
          )
        } />

        <Route path="/demo" element={<DemoDashboardPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/blog" element={<BlogPage />} />
        
        <Route 
          path="/dashboard" 
          element={
            owner ? (
              <DashboardPage owner={owner} onLogout={handleLogout} /> 
            ) : (
              <Navigate to="/" /> 
            )
          } 
        />
        
        <Route path="/share/:token" element={<SharedGroupPage />} />
        
        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </HelmetProvider>
  );
};

export default App;