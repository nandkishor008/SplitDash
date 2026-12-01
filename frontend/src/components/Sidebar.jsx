import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowUpRight,
  ChartNoAxesColumn,
  CirclePlus,
  Compass,
  House,
  MessageCircle,
  Plus,
  ReceiptText,
  Search,
  Scale,
  UserRoundPlus,
  UsersRound,
  X,
} from "lucide-react";
import axiosClient from "../api/axiosClient";

const Sidebar = ({
  owner,
  onGroupSelected,
  onFriendsLoaded,
  currentGroup,
  currentGroupId,
  totalSpend = 0,
  expenseCount = 0,
  balances,
  mobileOpen,
  setMobileOpen,
}) => {
  const [friends, setFriends] = useState([]);
  const [groups, setGroups] = useState([]);
  const [showFriendModal, setShowFriendModal] = useState(false);
  const [newFriendName, setNewFriendName] = useState("");
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [newGroupName, setNewGroupName] = useState("");
  const [memberIds, setMemberIds] = useState([]);
  const [modalError, setModalError] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [search, setSearch] = useState("");
  const searchRef = useRef(null);

  const visibleGroups = useMemo(
    () => groups.filter((group) => group.name.toLowerCase().includes(search.trim().toLowerCase())),
    [groups, search]
  );
  const visibleFriends = useMemo(
    () => friends.filter((friend) => friend.name.toLowerCase().includes(search.trim().toLowerCase())),
    [friends, search]
  );

  const loadFriends = async () => {
    const res = await axiosClient.get(`/friends?ownerId=${owner._id}`);
    setFriends(res.data);
    onFriendsLoaded(res.data);
  };

  const loadGroups = async () => {
    const res = await axiosClient.get(`/groups?ownerId=${owner._id}`);
    setGroups(res.data);
    if (res.data.length > 0) onGroupSelected(res.data[0]);
  };

  useEffect(() => {
    loadFriends().catch(console.error);
    loadGroups().catch(console.error);
  }, []);

  useEffect(() => {
    const handleSearchShortcut = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchRef.current?.focus();
      }
      if (event.key === "Escape" && searchRef.current === document.activeElement) {
        setSearch("");
        searchRef.current.blur();
      }
    };
    window.addEventListener("keydown", handleSearchShortcut);
    return () => window.removeEventListener("keydown", handleSearchShortcut);
  }, []);

  const closeDrawer = () => {
    if (typeof setMobileOpen === "function") setMobileOpen(false);
  };

  const handleAddFriend = async (event) => {
    event.preventDefault();
    setModalError("");
    const name = newFriendName.trim();
    if (!name) return;
    setIsSaving(true);
    try {
      const res = await axiosClient.post("/friends", { name });
      const updated = [...friends, res.data].sort((a, b) => a.name.localeCompare(b.name));
      setFriends(updated);
      onFriendsLoaded(updated);
      setNewFriendName("");
      setShowFriendModal(false);
    } catch (error) {
      console.error("Could not add friend:", error);
      setModalError(error.response?.data?.message || "Could not add this person. Check your connection and try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const toggleMember = (id) => {
    setMemberIds((selected) => selected.includes(id)
      ? selected.filter((item) => item !== id)
      : [...selected, id]);
  };

  const handleCreateGroup = async (event) => {
    event.preventDefault();
    setModalError("");
    const name = newGroupName.trim();
    if (!name || memberIds.length === 0) return;
    setIsSaving(true);
    try {
      const res = await axiosClient.post("/groups", { name, memberIds });
      const updated = [res.data, ...groups];
      setGroups(updated);
      setNewGroupName("");
      setMemberIds([]);
      setShowGroupModal(false);
      onGroupSelected(res.data);
      closeDrawer();
    } catch (error) {
      console.error("Could not create group:", error);
      setModalError(error.response?.data?.message || "Could not create this group. Check your connection and try again.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteFriend = async (friend) => {
    if (!window.confirm(`Delete ${friend.name} from your friends?`)) return;
    await axiosClient.delete(`/friends/${friend._id}`);
    const updated = friends.filter((item) => item._id !== friend._id);
    setFriends(updated);
    onFriendsLoaded(updated);
  };

  const handleDeleteGroup = async (event, group) => {
    event.stopPropagation();
    if (!window.confirm(`Delete “${group.name}” and its expenses?`)) return;
    await axiosClient.delete(`/groups/${group._id}`);
    const updated = groups.filter((item) => item._id !== group._id);
    setGroups(updated);
    if (currentGroupId === group._id) onGroupSelected(updated[0] || null);
  };

  return (
    <>
      <button
        type="button"
        className={`drawer-backdrop ${mobileOpen ? "is-visible" : ""}`}
        aria-label="Close menu"
        onClick={closeDrawer}
      />
      <aside className={`app-sidebar ${mobileOpen ? "is-open" : ""}`}>
        <div className="sidebar-top">
          <div className="sidebar-brand">
            <span className="brand-mark">s.</span>
            <span>splitdash</span>
          </div>
          <button type="button" className="sidebar-close" aria-label="Close menu" onClick={closeDrawer}>
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-workspace">
          <span className="workspace-icon"><Compass size={17} /></span>
          <span className="workspace-copy"><strong>Your space</strong><small>PERSONAL WORKSPACE</small></span>
          <ArrowUpRight size={14} className="workspace-arrow" />
        </div>

        <label className="sidebar-search">
          <Search size={15} />
          <input ref={searchRef} value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find a group or friend" />
          <kbd>Ctrl K</kbd>
        </label>

        <section className="sidebar-section">
          <div className="sidebar-section-head">
            <span>YOUR GROUPS</span>
            <button type="button" aria-label="Create a group" onClick={() => setShowGroupModal(true)}>
              <Plus size={16} />
            </button>
          </div>
          <div className="sidebar-list">
            {visibleGroups.length ? visibleGroups.map((group) => (
              <div
                className={`sidebar-group ${currentGroupId === group._id ? "is-active" : ""}`}
                key={group._id}
                onClick={() => { onGroupSelected(group); closeDrawer(); }}
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onGroupSelected(group);
                    closeDrawer();
                  }
                }}
              >
                <span className="group-list-icon"><UsersRound size={15} /></span>
                <span className="sidebar-item-copy">
                  <strong>{group.name}</strong>
                  <small>{group.members?.length || 0} people</small>
                </span>
                <button
                  type="button"
                  className="sidebar-item-delete"
                  aria-label={`Delete ${group.name}`}
                  onClick={(event) => handleDeleteGroup(event, group)}
                >
                  <X size={14} />
                </button>
              </div>
            )) : (
              <div className="sidebar-empty">{search ? "No matching groups." : "Your first group goes here."}</div>
            )}
          </div>
          <button type="button" className="sidebar-add-link" onClick={() => setShowGroupModal(true)}>
            <CirclePlus size={15} /> New group
          </button>
        </section>

        <section className="sidebar-section friends-section">
          <div className="sidebar-section-head">
            <span>PEOPLE</span>
            <button type="button" aria-label="Add a friend" onClick={() => setShowFriendModal(true)}>
              <Plus size={16} />
            </button>
          </div>
          <div className="sidebar-list">
            {visibleFriends.length ? visibleFriends.map((friend, index) => (
              <div className="sidebar-friend" key={friend._id}>
                <span className={`friend-avatar avatar-${index % 5}`}>{friend.name.slice(0, 1).toUpperCase()}</span>
                <span className="sidebar-item-copy"><strong>{friend.name}</strong></span>
                <button
                  type="button"
                  className="sidebar-item-delete"
                  aria-label={`Delete ${friend.name}`}
                  onClick={() => handleDeleteFriend(friend)}
                >
                  <X size={14} />
                </button>
              </div>
            )) : (
              <div className="sidebar-empty">{search ? "No matching people." : "Add people you share with."}</div>
            )}
          </div>
          <button type="button" className="sidebar-add-link" onClick={() => setShowFriendModal(true)}>
            <UserRoundPlus size={15} /> Add a person
          </button>
        </section>

        {currentGroup && (
          <>
            <section className="demo-sidebar-snapshot" aria-label="Active group snapshot">
              <span className="demo-sidebar-section-label">CURRENT GROUP SNAPSHOT</span>
              <div className="demo-sidebar-spend">
                <span>Shared spending</span>
                <strong>₹{Number(totalSpend || 0).toLocaleString("en-IN", { maximumFractionDigits: 2 })}</strong>
              </div>
              <div className="demo-sidebar-metrics">
                <span><ReceiptText size={13} /> {expenseCount} expenses</span>
                <span><Scale size={13} /> {balances?.simplified?.length || 0} to settle</span>
              </div>
            </section>
            <nav className="demo-sidebar-nav" aria-label="Group quick navigation">
              <span className="demo-sidebar-section-label">QUICK JUMP</span>
              <a href="#dashboard-overview" onClick={closeDrawer}><ChartNoAxesColumn size={15} /> Overview</a>
              <a href="#expense-insights" onClick={closeDrawer}><ChartNoAxesColumn size={15} /> Spending chart</a>
              <a href="#trip-assistant" onClick={closeDrawer}><MessageCircle size={15} /> Add by chat</a>
              <a href="#balances" onClick={closeDrawer}><Scale size={15} /> Balances</a>
              <a href="#expenses" onClick={closeDrawer}><ReceiptText size={15} /> Expense list</a>
            </nav>
          </>
        )}

        <div className="sidebar-bottom">
          <span className="sidebar-avatar">{owner?.name?.slice(0, 1)?.toUpperCase() || "S"}</span>
          <span className="sidebar-item-copy">
            <strong>{owner?.name || "Your account"}</strong>
            <small>PERSONAL ACCOUNT</small>
          </span>
          <House size={16} className="sidebar-bottom-icon" />
        </div>
      </aside>

      {showFriendModal && (
        <div className="modal-backdrop" onClick={() => setShowFriendModal(false)}>
          <form className="app-modal" onClick={(event) => event.stopPropagation()} onSubmit={handleAddFriend}>
            <button type="button" className="modal-close" aria-label="Close" onClick={() => setShowFriendModal(false)}><X size={18} /></button>
            <span className="eyebrow">YOUR PEOPLE</span>
            <h2>Add someone</h2>
            <p>Add a name once, then bring them into any group.</p>
            <label className="field-label" htmlFor="friend-name">Their name</label>
            <input id="friend-name" className="text-field" autoFocus maxLength={60} value={newFriendName} onChange={(event) => setNewFriendName(event.target.value)} placeholder="e.g. Alex" />
            {modalError && <div className="form-error" role="alert">{modalError}</div>}
            <div className="modal-actions">
              <button type="button" className="button-quiet" onClick={() => setShowFriendModal(false)}>Cancel</button>
              <button type="submit" className="button-primary" disabled={!newFriendName.trim() || isSaving}>{isSaving ? "Adding…" : "Add person"} <ArrowUpRight size={15} /></button>
            </div>
          </form>
        </div>
      )}

      {showGroupModal && (
        <div className="modal-backdrop" onClick={() => setShowGroupModal(false)}>
          <form className="app-modal" onClick={(event) => event.stopPropagation()} onSubmit={handleCreateGroup}>
            <button type="button" className="modal-close" aria-label="Close" onClick={() => setShowGroupModal(false)}><X size={18} /></button>
            <span className="eyebrow">MAKE A LITTLE SPACE</span>
            <h2>Start a group</h2>
            <p>A trip, a household, a shared dinner. Give it a name and pick your people.</p>
            <label className="field-label" htmlFor="group-name">Group name</label>
            <input id="group-name" className="text-field" autoFocus maxLength={70} value={newGroupName} onChange={(event) => setNewGroupName(event.target.value)} placeholder="e.g. Cabin weekend" />
            <span className="field-label member-field-label">Who's in?</span>
            <div className="member-picker">
              {friends.length ? friends.map((friend) => (
                <button
                  type="button"
                  className={`member-option ${memberIds.includes(friend._id) ? "selected" : ""}`}
                  key={friend._id}
                  aria-pressed={memberIds.includes(friend._id)}
                  onClick={() => toggleMember(friend._id)}
                >
                  <span className="member-check">{memberIds.includes(friend._id) ? <span>✓</span> : null}</span>
                  {friend.name}
                </button>
              )) : <p className="member-empty">Add a person first, then they’ll show up here.</p>}
            </div>
            {modalError && <div className="form-error" role="alert">{modalError}</div>}
            <div className="modal-actions">
              <button type="button" className="button-quiet" onClick={() => setShowGroupModal(false)}>Cancel</button>
              <button type="submit" className="button-primary" disabled={!newGroupName.trim() || memberIds.length === 0 || isSaving}>
                {isSaving ? "Creating…" : "Create group"} <ArrowUpRight size={15} />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};

export default Sidebar;
