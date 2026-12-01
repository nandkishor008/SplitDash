import React from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";

const FooterPublic = () => (
  <footer className="public-footer">
    <div className="footer-inner">
      <div className="footer-brand">
        <Link to="/" className="brand-lockup">
          <span className="brand-mark">s.</span>
          <span>splitdash</span>
        </Link>
        <p>Less keeping score.<br />More being there.</p>
        <span className="footer-credit">Made for the people you share life with.</span>
      </div>

      <div className="footer-link-column">
        <span className="footer-label">Explore</span>
        <Link to="/how-it-works">How it works</Link>
        <Link to="/about">Our story</Link>
        <Link to="/blog">Notes</Link>
      </div>

      <div className="footer-note">
        <span className="footer-label">A little less awkward</span>
        <p>Keep the plans. Lose the mental math.</p>
        <Link to="/login" className="footer-try-link">Try SplitDash <ArrowUpRight size={15} /></Link>
      </div>
    </div>
    <div className="footer-bottom">
      <span>© {new Date().getFullYear()} SplitDash</span>
      <span>Photos via <a href="https://unsplash.com" target="_blank" rel="noreferrer">Unsplash</a></span>
    </div>
  </footer>
);

export default FooterPublic;
