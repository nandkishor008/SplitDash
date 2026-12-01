import React from "react";
import { ArrowDown, LogOut, Sparkles } from "lucide-react";

const Navbar = ({ currentGroupName, owner, onLogout, isShared }) => {
  const initials = owner?.name
    ?.split(" ")
    .map((part) => part[0]?.toUpperCase())
    .join("")
    .slice(0, 2);

  return (
    <header className="dashboard-topbar">
      <div className="dashboard-breadcrumb">
        <span className="breadcrumb-root">Your space</span>
        <span className="breadcrumb-separator">/</span>
        <span className="breadcrumb-current">{currentGroupName || (isShared ? "Shared group" : "Overview")}</span>
      </div>
      <div className="topbar-actions">
        <span className="sync-status"><span /> Up to date</span>
        {owner?.name && (
          <div className="profile-chip">
            <span className="profile-avatar">{initials}</span>
            <span className="profile-name">{owner.name}</span>
            <ArrowDown size={13} />
          </div>
        )}
        {onLogout && (
          <button type="button" className="logout-button" onClick={onLogout} aria-label="Log out">
            <LogOut size={15} /><span>Log out</span>
          </button>
        )}
        {isShared && (
          <span className="shared-view-badge"><Sparkles size={14} /> Shared with you</span>
        )}
      </div>
    </header>
  );
};

export default Navbar;
