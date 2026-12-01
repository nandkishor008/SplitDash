import React, { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, ChevronDown, Copy, Link2, LockKeyhole, UsersRound } from "lucide-react";
import axiosClient from "../api/axiosClient";

const GroupCard = ({ group, isShared, onGroupUpdated, expenses = [] }) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [isCopied, setIsCopied] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);
  const [shareFeedback, setShareFeedback] = useState("");
  const dropdownRef = useRef(null);

  const totalTripExpense = expenses.reduce((total, expense) => {
    if (expense.category === "settlement" || expense.description === "Settle up" || expense.description?.startsWith("Settlement payment")) return total;
    return total + (Number(expense.totalAmount || expense.amount) || 0);
  }, 0);

  const isEditor = group?.sharePermission === "editor" && group?.sharePermissionConfirmed === true;
  const memberCount = group?.members?.length || 0;
  const shareLink = `${window.location.origin}/share/${group?.shareToken}`;

  const copyText = async (text) => {
    if (navigator.clipboard?.writeText && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }

    const input = document.createElement("textarea");
    input.value = text;
    input.setAttribute("readonly", "");
    input.style.position = "fixed";
    input.style.opacity = "0";
    document.body.appendChild(input);
    input.select();
    const copied = document.execCommand("copy");
    input.remove();
    if (!copied) throw new Error("Clipboard access is unavailable.");
  };

  const copyLink = async () => {
    try {
      await copyText(shareLink);
      setIsCopied(true);
      setShareFeedback("");
      window.setTimeout(() => setIsCopied(false), 2200);
    } catch (error) {
      console.error("Could not copy the group link:", error);
      setShareFeedback("Couldn't copy the link. You can open it with the link button.");
    }
  };

  const shareWithFriends = async () => {
    if (!navigator.share) {
      await copyLink();
      return;
    }

    try {
      await navigator.share({
        title: `${group.name} on SplitDash`,
        text: `Keep up with shared expenses in ${group.name}.`,
        url: shareLink,
      });
    } catch (error) {
      if (error.name !== "AbortError") {
        console.error("Could not share the group link:", error);
        setShareFeedback("Couldn't open the share sheet. Try copying the link instead.");
      }
    }
  };

  const togglePermission = async () => {
    setIsUpdating(true);
    setShareFeedback("");
    try {
      const response = await axiosClient.patch(`/groups/${group._id}/share-settings`, {
        shareEnabled: true,
        sharePermission: isEditor ? "viewer" : "editor",
      });
      onGroupUpdated({ ...response.data, members: group.members });
    } catch (error) {
      console.error("Could not update group sharing settings:", error);
      setShareFeedback(error.response?.data?.message || "Could not update sharing. Please try again.");
    } finally {
      setIsUpdating(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) setShowDropdown(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  if (!group) return null;

  return (
    <section className="group-overview-card">
      <div className="group-cover">
        <img
          src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1400&q=82"
          alt=""
          aria-hidden="true"
        />
        <div className="group-cover-shade" />
        <div className="group-cover-content">
          <span className="group-cover-label"><UsersRound size={14} /> YOUR GROUP</span>
          <h2>{group.name}</h2>
          <p>{memberCount} {memberCount === 1 ? "person" : "people"} keeping track together</p>
        </div>
        <div className="group-cover-spend">
          <span>SHARED SPENDING</span>
          <strong>₹{totalTripExpense.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
          <small>{expenses.filter((expense) => expense.category !== "settlement").length} recorded expenses</small>
        </div>
      </div>

      <div className="group-details-row">
        <div className="group-member-strip">
          <div className="member-avatar-stack">
            {(group.members || []).slice(0, 5).map((member, index) => (
              <span className={`friend-avatar avatar-${index % 5}`} title={member.name || "Group member"} key={member._id || String(member)}>
                {member.name?.slice(0, 1)?.toUpperCase() || "?"}
              </span>
            ))}
            {memberCount > 5 && <span className="avatar-overflow">+{memberCount - 5}</span>}
          </div>
          <div>
            <strong>{memberCount} people</strong>
            <span>{(group.members || []).map((member) => member.name || "Friend").join(", ")}</span>
          </div>
        </div>

        {isShared ? (
          <span className="shared-permission"><LockKeyhole size={14} /> {isEditor ? "Guests can add expenses" : "View only"}</span>
        ) : (
          <>
            <div className="group-share-actions">
              <button type="button" className="button-quiet button-share" onClick={shareWithFriends}>
                <ArrowUpRight size={15} /> Share with friends
              </button>
              <button type="button" className="button-quiet button-share" onClick={copyLink}>
                {isCopied ? <Check size={15} /> : <Copy size={15} />}
                {isCopied ? "Copied" : "Copy link"}
              </button>
              <button
                type="button"
                className={`permission-toggle ${isEditor ? "permission-editor" : ""}`}
                disabled={isUpdating}
                onClick={togglePermission}
                title="Choose whether guests can add expenses"
                aria-label={isEditor ? "Switch group link to view only" : "Allow guests to add expenses"}
              >
                {isEditor ? <UsersRound size={15} /> : <LockKeyhole size={15} />}
                {isEditor ? "Switch to view only" : "Allow guests to add expenses"}
                <ChevronDown size={14} />
              </button>
              <a className="icon-link-button" href={shareLink} target="_blank" rel="noreferrer" aria-label="Open shared group link">
                <Link2 size={16} /><ArrowUpRight size={13} />
              </a>
            </div>
            {shareFeedback && <span className="group-share-feedback" role="status">{shareFeedback}</span>}
            <div className="group-share-mobile" ref={dropdownRef}>
              <button type="button" className="button-quiet" onClick={() => setShowDropdown((visible) => !visible)}>
                <span>Group sharing</span><ChevronDown size={15} />
              </button>
              {showDropdown && (
                <div className="group-share-menu">
                  <button type="button" onClick={() => { shareWithFriends(); setShowDropdown(false); }}>
                    <ArrowUpRight size={15} /> Share with friends
                  </button>
                  <button type="button" onClick={() => { copyLink(); setShowDropdown(false); }}>
                    {isCopied ? <Check size={15} /> : <Copy size={15} />} {isCopied ? "Link copied" : "Copy invite link"}
                  </button>
                  <button type="button" disabled={isUpdating} onClick={() => { togglePermission(); setShowDropdown(false); }}>
                    {isEditor ? <LockKeyhole size={15} /> : <UsersRound size={15} />}
                    {isEditor ? "Switch to view only" : "Allow guests to add expenses"}
                  </button>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default GroupCard;
