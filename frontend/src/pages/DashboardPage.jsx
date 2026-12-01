import React, { useState, useCallback, useEffect, useMemo } from "react";
import axiosClient from "../api/axiosClient";
import { ArrowUpRight, Menu, Plus, ReceiptText, UsersRound } from "lucide-react";

import Navbar from "../components/Navbar";
import Sidebar from "../components/Sidebar";
import GroupCard from "../components/GroupCard";
import ExpenseForm from "../components/ExpenseForm";
import ExpenseTable from "../components/ExpenseTable";
import BalanceSummary from "../components/BalanceSummary";
import SettleModal from "../components/SettleModal";
import ExpenseInsights from "../components/ExpenseInsights";
import TripAssistant from "../components/TripAssistant";

const isSettlementExpense = (expense) => (
  expense.category === "settlement"
  || expense.description === "Settle up"
  || expense.description?.startsWith("Settlement payment")
);

const DashboardPage = ({ owner, onLogout, sharedGroup, isShared }) => {
  const [currentGroup, setCurrentGroup] = useState(sharedGroup || null);
  const [expenses, setExpenses] = useState([]);
  const [balances, setBalances] = useState({ simplified: [], perUser: [], pairwise: {} });
  const [friends, setFriends] = useState([]);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [showExpenseModal, setShowExpenseModal] = useState(false);
  const canEdit = !isShared || (currentGroup?.sharePermission === 'editor');
  const activeUsers = currentGroup?.members || (isShared ? [] : friends);
  const totalSpend = useMemo(() => expenses.reduce((sum, expense) => {
    if (isSettlementExpense(expense)) return sum;
    return sum + (Number(expense.totalAmount || expense.amount) || 0);
  }, 0), [expenses]);

  const fetchGroupData = useCallback(async (group) => {
    if (!group?._id) return;
    try {
      setLoadError("");
      const shareConfig = isShared && group.shareToken
        ? { headers: { "X-Group-Share-Token": group.shareToken } }
        : undefined;
      const groupRequest = isShared
        ? axiosClient.get(`/groups/share/${group.shareToken}`)
        : axiosClient.get(`/groups/${group._id}`);
      const [eRes, bRes, gRes] = await Promise.all([
        axiosClient.get(`/expenses/group/${group._id}`, shareConfig),
        axiosClient.get(`/balances/group/${group._id}`, shareConfig),
        groupRequest,
      ]);
      setExpenses(eRes.data);
      setBalances(bRes.data);
      setCurrentGroup(gRes.data);
    } catch (error) {
      console.error(error);
      setLoadError("We couldn’t load this group right now. Try selecting it again.");
    }
  }, [isShared]);

  useEffect(() => {
    if (sharedGroup?._id) fetchGroupData(sharedGroup);
  }, [sharedGroup, fetchGroupData]);

  const handleGroupSelected = (group) => {
    if (isShared) return;
    setCurrentGroup(group);
    setExpenses([]);
    setBalances({ simplified: [], perUser: [], pairwise: {} });
    setLoadError("");
    if (group) fetchGroupData(group).catch(console.error);
    setMobileOpen(false);
  };

  const handleExpenseAdded = () => { if (currentGroup) fetchGroupData(currentGroup); };
  const handleDeleteExpense = async (id) => {
    await axiosClient.delete(`/expenses/${id}`);
    if (currentGroup) fetchGroupData(currentGroup);
  };

  return (
    <div className="app-shell">

      {!isShared && (
        <div className="mobile-header">
           <button className="menu-btn" onClick={() => setMobileOpen(true)} aria-label="Open menu">
             <Menu size={19} />
           </button>
           <div className="mobile-logo"><span className="brand-mark">s.</span> splitdash</div>
           <span className="mobile-header-spacer" />
        </div>
      )}

      {!isShared && (
        <Sidebar
          owner={owner}
          onGroupSelected={handleGroupSelected}
          onFriendsLoaded={setFriends}
          currentGroup={currentGroup}
          currentGroupId={currentGroup?._id}
          totalSpend={totalSpend}
          expenseCount={expenses.filter((expense) => !isSettlementExpense(expense)).length}
          balances={balances}
          mobileOpen={mobileOpen}
          setMobileOpen={setMobileOpen}
        />
      )}

      <main className="main-area dashboard-account-main">
        <Navbar currentGroupName={currentGroup?.name} owner={owner} onLogout={onLogout} isShared={isShared} />

        <div className="dashboard-account-content">
          {loadError && <div className="dashboard-error" role="alert">{loadError}</div>}
          {!isShared && (
            <section className="dashboard-welcome demo-welcome">
              <div>
                <span className="eyebrow">{new Intl.DateTimeFormat("en", { weekday: "long", month: "long", day: "numeric" }).format(new Date())}</span>
                <h1>Good to see you, {owner?.name?.split(" ")[0] || "friend"}.</h1>
                <p>{currentGroup ? "Your group, spending chart and trip chat are all in one place." : "Create a group to start sharing expenses."}</p>
              </div>
              {currentGroup && canEdit && (
                <button type="button" className="button-primary" onClick={() => setShowExpenseModal(true)}>
                  <Plus size={16} /> Add expense <ArrowUpRight size={15} />
                </button>
              )}
            </section>
          )}

          {currentGroup ? (
            <>
              {!isShared && (
                <section className="dashboard-stat-row" id="dashboard-overview" aria-label="Group overview">
                  <article className="dashboard-stat">
                    <span className="dashboard-stat-icon stat-icon-green"><ReceiptText size={17} /></span>
                    <span className="dashboard-stat-label">SHARED SPENDING</span>
                    <strong>₹{totalSpend.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
                    <small>Across {expenses.filter((expense) => !isSettlementExpense(expense)).length} expenses</small>
                  </article>
                  <article className="dashboard-stat">
                    <span className="dashboard-stat-icon stat-icon-blue"><UsersRound size={17} /></span>
                    <span className="dashboard-stat-label">IN THIS GROUP</span>
                    <strong>{currentGroup.members?.length || 0} people</strong>
                    <small>{currentGroup.name}</small>
                  </article>
                  <article className="dashboard-stat dashboard-stat-note">
                    <div className="stat-note-avatars">
                      {(currentGroup.members || []).slice(0, 4).map((member, index) => (
                        <span className={`friend-avatar avatar-${index % 5}`} key={member._id || String(member)}>{member.name?.slice(0, 1)?.toUpperCase() || "?"}</span>
                      ))}
                      {(currentGroup.members || []).length > 4 && <span className="avatar-overflow">+{currentGroup.members.length - 4}</span>}
                    </div>
                    <strong>{balances.simplified?.length ? `${balances.simplified.length} balances to settle` : "Everyone’s settled"}</strong>
                    <small>{balances.simplified?.length ? "The latest picture, all in one place." : "A good place to be."}</small>
                  </article>
                </section>
              )}
              <GroupCard
                group={currentGroup}
                balances={balances}
                isShared={isShared}
                onGroupUpdated={(g) => setCurrentGroup(g)}
                expenses={expenses}
              />
              {!isShared && (
                <>
                  <ExpenseInsights expenses={expenses} />
                  <TripAssistant
                    group={currentGroup}
                    users={activeUsers}
                    onExpenseAdded={handleExpenseAdded}
                  />
                </>
              )}

              {canEdit && (
                <ExpenseForm
                  group={currentGroup}
                  users={activeUsers}
                  shareToken={isShared ? currentGroup.shareToken : undefined}
                  onExpenseAdded={handleExpenseAdded}
                  open={showExpenseModal}
                  onOpenChange={setShowExpenseModal}
                />
              )}

              <BalanceSummary balances={balances} users={activeUsers} />

              {!isShared && (
                <SettleModal
                  group={currentGroup}
                  users={activeUsers}
                  pairwise={balances.pairwise}
                  onAfterSettle={() => fetchGroupData(currentGroup)}
                />
              )}
              <ExpenseTable
                expenses={expenses}
                onDelete={!isShared ? handleDeleteExpense : null}
                isShared={isShared}
              />
            </>
          ) : (
            <div className="dashboard-empty" id="dashboard-overview">
              <span className="empty-illustration"><UsersRound size={30} /></span>
              <span className="eyebrow">A LITTLE SPACE FOR EVERYONE</span>
              <h2>No group yet.</h2>
              <p>Create a group for the next trip, shared home or dinner. Add expenses as they happen and see the balance take shape.</p>
              {!isShared && <button type="button" className="button-primary" onClick={() => setMobileOpen(true)}>Open your groups <ArrowUpRight size={15} /></button>}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default DashboardPage;