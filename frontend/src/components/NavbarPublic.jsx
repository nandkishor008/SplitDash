import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Menu, X } from "lucide-react";

const NavbarPublic = () => {
  const [isOpen, setIsOpen] = useState(false);
  const closeMenu = () => setIsOpen(false);

  return (
    <header className="public-nav">
      <nav className="public-nav-inner" aria-label="Main navigation">
        <Link to="/" className="brand-lockup" onClick={closeMenu}>
          <span className="brand-mark">s.</span>
          <span>splitdash</span>
        </Link>

        <div className="public-nav-links">
          <Link to="/how-it-works">How it works</Link>
          <Link to="/about">Our story</Link>
          <Link to="/blog">Notes</Link>
          <Link to="/login">Log in</Link>
        </div>

        <Link to="/demo" className="nav-cta">
          Try the demo <ArrowUpRight size={15} strokeWidth={2.2} />
        </Link>

        <button
          type="button"
          className="nav-menu-toggle"
          aria-label={isOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={isOpen}
          onClick={() => setIsOpen((open) => !open)}
        >
          {isOpen ? <X size={21} /> : <Menu size={21} />}
        </button>
      </nav>

      <div className={`public-mobile-menu ${isOpen ? "is-open" : ""}`}>
        <Link to="/how-it-works" onClick={closeMenu}>How it works</Link>
        <Link to="/about" onClick={closeMenu}>Our story</Link>
        <Link to="/blog" onClick={closeMenu}>Notes</Link>
        <Link to="/login" onClick={closeMenu}>Log in</Link>
        <Link to="/demo" className="mobile-nav-cta" onClick={closeMenu}>Try the demo</Link>
      </div>
    </header>
  );
};

export default NavbarPublic;
