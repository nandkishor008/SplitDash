import React, { useMemo, useState } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import { ArrowRight, ArrowUpRight, ChartNoAxesColumn, Copy, House, MessageCircle, ReceiptText, Scale, Sparkles, UsersRound } from "lucide-react";
import BalanceSummary from "../components/BalanceSummary";
import ExpenseForm from "../components/ExpenseForm";
import ExpenseTable from "../components/ExpenseTable";
import SettleModal from "../components/SettleModal";
import ExpenseInsights from "../components/ExpenseInsights";
import TripAssistant from "../components/TripAssistant";

const demoMembers = [
  { _id: "demo-alex", name: "Alex" },
  { _id: "demo-mira", name: "Mira" },
  { _id: "demo-sam", name: "Sam" },
  { _id: "demo-riya", name: "Riya" },
];

const demoGroup = {
  _id: "demo-coast-weekend",
  name: "Coast weekend",
  members: demoMembers,
  sharePermission: "editor",
};

const createDemoExpense = (id, description, amount, paidById, category, shares) => ({
  _id: id,
  description,
  totalAmount: amount,
  category,
  splitType: "EQUAL",
  paidBy: demoMembers.find((member) => member._id === paidById),
  participants: shares.map(([userId, share]) => ({
    user: demoMembers.find((member) => member._id === userId),
    amount: share,
  })),
  createdAt: new Date(Date.now() - Math.random() * 4 * 86400000).toISOString(),
});

const initialExpenses = [
  createDemoExpense("demo-expense-1", "Seafood lunch", 3240, "demo-mira", "food", [
    ["demo-alex", 810], ["demo-mira", 810], ["demo-sam", 810], ["demo-riya", 810],
  ]),
  createDemoExpense("demo-expense-2", "Ride to the coast", 960, "demo-alex", "transport", [
    ["demo-alex", 240], ["demo-mira", 240], ["demo-sam", 240], ["demo-riya", 240],
  ]),
  createDemoExpense("demo-expense-3", "Guesthouse", 6800, "demo-sam", "stay", [
    ["demo-alex", 1700], ["demo-mira", 1700], ["demo-sam", 1700], ["demo-riya", 1700],
  ]),
  createDemoExpense("demo-expense-4", "Coffee and pastries", 680, "demo-riya", "food", [
    ["demo-alex", 170], ["demo-mira", 170], ["demo-sam", 170], ["demo-riya", 170],
  ]),
];

const buildBalances = (expenses) => {
  const net = Object.fromEntries(demoMembers.map((member) => [member._id, 0]));
  expenses.forEach((expense) => {
    if (expense.category === "settlement") {
      net[expense.paidBy._id] += expense.totalAmount;
      expense.participants.forEach((participant) => { net[participant.user._id] -= participant.amount; });
      return;
    }
    net[expense.paidBy._id] += expense.totalAmount;
    expense.participants.forEach((participant) => { net[participant.user._id] -= participant.amount; });
  });

  const debtors = [];
  const creditors = [];
  const perUser = demoMembers.map((member) => {
    const balance = Number(net[member._id].toFixed(2));
    if (balance < -0.005) debtors.push({ id: member._id, amount: -balance });
    if (balance > 0.005) creditors.push({ id: member._id, amount: balance });
    return {
      userId: member._id,
      owes: Math.max(0, -balance),
      owed: Math.max(0, balance),
    };
  });

  const simplified = [];
  const pairwise = {};
  let debtorIndex = 0;
  let creditorIndex = 0;
  while (debtorIndex < debtors.length && creditorIndex < creditors.length) {
    const debtor = debtors[debtorIndex];
    const creditor = creditors[creditorIndex];
    const amount = Math.min(debtor.amount, creditor.amount);
    if (amount > 0.005) {
      const from = demoMembers.find((member) => member._id === debtor.id);
      const to = demoMembers.find((member) => member._id === creditor.id);
      simplified.push({
        from: from._id,
        to: to._id,
        fromName: from.name,
        toName: to.name,
        amount: Number(amount.toFixed(2)),
      });
      pairwise[`${from._id}_${to._id}`] = Number(amount.toFixed(2));
    }
    debtor.amount = Number((debtor.amount - amount).toFixed(2));
    creditor.amount = Number((creditor.amount - amount).toFixed(2));
    if (debtor.amount < 0.005) debtorIndex += 1;
    if (creditor.amount < 0.005) creditorIndex += 1;
  }
  return { simplified, perUser, pairwise };
};

const DemoDashboardPage = () => {
  const [expenses, setExpenses] = useState(initialExpenses);
  const [copied, setCopied] = useState(false);
  const balances = useMemo(() => buildBalances(expenses), [expenses]);
  const totalSpend = expenses.reduce((sum, expense) => (
    expense.category === "settlement" ? sum : sum + expense.totalAmount
  ), 0);

  const addExpense = async (payload) => {
    const total = Math.round(payload.totalAmount * 100);
    let percentShares = [];
    if (payload.splitType === "PERCENT") {
      const percentages = payload.percentages.map(Number);
      const totalPercent = percentages.reduce((sum, percent) => sum + percent, 0);
      percentShares = percentages.map((percent, index) => {
        const exactCents = (percent / totalPercent) * total;
        const cents = Math.floor(exactCents);
        return { index, cents, remainder: exactCents - cents };
      });
      let remainingCents = total - percentShares.reduce((sum, share) => sum + share.cents, 0);
      const remainderOrder = [...percentShares].sort((a, b) => b.remainder - a.remainder || a.index - b.index);
      for (let index = 0; index < remainingCents; index += 1) {
        remainderOrder[index].cents += 1;
      }
    }
    const shares = payload.participantIds.map((id, index) => {
      let cents;
      if (payload.splitType === "EXACT") {
        cents = Math.round(payload.exactAmounts[index] * 100);
      } else if (payload.splitType === "PERCENT") {
        cents = percentShares[index].cents;
      } else {
        const base = Math.floor(total / payload.participantIds.length);
        const remainder = total % payload.participantIds.length;
        cents = base + (index < remainder ? 1 : 0);
      }
      return [id, cents / 100];
    });

    const expense = {
      _id: `demo-expense-${Date.now()}`,
      description: payload.description,
      totalAmount: payload.totalAmount,
      category: payload.category,
      splitType: payload.splitType,
      paidBy: demoMembers.find((member) => member._id === payload.paidBy),
      participants: shares.map(([id, amount]) => ({
        user: demoMembers.find((member) => member._id === id),
        amount,
      })),
      createdAt: new Date().toISOString(),
    };
    setExpenses((current) => [expense, ...current]);
    return expense;
  };

  const recordPayment = async ({ fromFriendId, toFriendId, amount }) => {
    const payment = {
      _id: `demo-settlement-${Date.now()}`,
      description: `Settlement payment`,
      totalAmount: amount,
      category: "settlement",
      splitType: "EXACT",
      paidBy: demoMembers.find((member) => member._id === fromFriendId),
      participants: [{
        user: demoMembers.find((member) => member._id === toFriendId),
        amount,
      }],
      createdAt: new Date().toISOString(),
    };
    setExpenses((current) => [payment, ...current]);
    return { message: `Payment of ₹${amount.toFixed(2)} recorded in this demo.` };
  };

  const removeExpense = (id) => setExpenses((current) => current.filter((expense) => expense._id !== id));

  const shareDemo = async () => {
    const url = `${window.location.origin}/demo`;
    try {
      if (navigator.share) {
        await navigator.share({ title: "Try SplitDash", text: "Take a look at this shared-expense demo.", url });
        return;
      }
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      if (error.name !== "AbortError") console.error("Could not share the demo link:", error);
    }
  };

  return (
    <>
      <Helmet>
        <title>Try SplitDash — Interactive demo</title>
        <meta name="description" content="Try adding shared expenses by form, chat or voice, explore the spending chart and settle balances. No account needed; demo changes stay in this page." />
      </Helmet>
      <div className="demo-shell">
        <aside className="demo-sidebar">
          <Link to="/" className="sidebar-brand"><span className="brand-mark">s.</span><span>splitdash</span></Link>
          <div className="demo-space-label"><span className="demo-space-dot" /> SAMPLE WORKSPACE</div>
          <span className="demo-sidebar-heading">YOUR GROUP</span>
          <div className="demo-sidebar-group"><span><UsersRound size={15} /></span><strong>Coast weekend</strong><i /></div>
          <div className="demo-sidebar-member-label">PEOPLE IN THIS GROUP</div>
          <div className="demo-sidebar-members">
            {demoMembers.map((member, index) => (
              <div className="demo-sidebar-person" key={member._id}>
                <span className={`friend-avatar avatar-${index}`}>{member.name[0]}</span><span>{member.name}</span>
              </div>
            ))}
          </div>
          <section className="demo-sidebar-snapshot" aria-label="Trip snapshot">
            <span className="demo-sidebar-section-label">TRIP SNAPSHOT</span>
            <div className="demo-sidebar-spend">
              <span>Shared spending</span>
              <strong>₹{totalSpend.toLocaleString("en-IN", { maximumFractionDigits: 2 })}</strong>
            </div>
            <div className="demo-sidebar-metrics">
              <span><ReceiptText size={13} /> {expenses.filter((expense) => expense.category !== "settlement").length} expenses</span>
              <span><Scale size={13} /> {balances.simplified.length ? `${balances.simplified.length} to settle` : "All settled"}</span>
            </div>
          </section>
          <nav className="demo-sidebar-nav" aria-label="Quick navigation">
            <span className="demo-sidebar-section-label">QUICK JUMP</span>
            <a href="#demo-overview"><ChartNoAxesColumn size={15} /> Overview</a>
            <a href="#expense-insights"><ChartNoAxesColumn size={15} /> Spending chart</a>
            <a href="#trip-assistant"><MessageCircle size={15} /> Add by chat</a>
            <a href="#balances"><Scale size={15} /> Balances</a>
            <a href="#expenses"><ReceiptText size={15} /> Expense list</a>
          </nav>
          <div className="demo-sidebar-footer"><Sparkles size={15} /><span>This is a sample group.<br />Your changes are temporary.</span></div>
        </aside>

        <main className="demo-main">
          <header className="demo-toolbar">
            <div className="demo-breadcrumb"><span>Try it out</span><span>/</span><strong>Coast weekend</strong></div>
            <div className="demo-toolbar-actions">
              <span className="demo-only-badge"><span /> DEMO MODE</span>
              <button type="button" className="button-quiet demo-share-button" onClick={shareDemo}>
                <Copy size={14} /> {copied ? "Copied" : "Share demo"}
              </button>
              <Link to="/login" className="demo-account-link">Make it yours <ArrowUpRight size={14} /></Link>
            </div>
          </header>

          <div className="demo-content">
            <div className="demo-notice"><Sparkles size={15} /><span>Go ahead, try things. Demo changes stay right here and disappear when you leave.</span><button type="button" onClick={shareDemo}>{copied ? "Copied!" : "Share demo"} <ArrowRight size={13} /></button></div>

            <section className="dashboard-welcome demo-welcome">
              <div>
                <span className="eyebrow">A SAMPLE GROUP · 4 PEOPLE</span>
                <h1>Make yourself at home.</h1>
                <p>Add a bill by form or chat, try voice input and see the spending chart update.</p>
              </div>
              <span className="demo-live-label"><span /> TRY IT LIVE</span>
            </section>

            <section className="dashboard-stat-row" id="demo-overview" aria-label="Demo group overview">
              <article className="dashboard-stat">
                <span className="dashboard-stat-icon stat-icon-green"><House size={17} /></span>
                <span className="dashboard-stat-label">SHARED SPENDING</span>
                <strong>₹{totalSpend.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong>
                <small>Across {expenses.filter((expense) => expense.category !== "settlement").length} expenses</small>
              </article>
              <article className="dashboard-stat">
                <span className="dashboard-stat-icon stat-icon-blue"><UsersRound size={17} /></span>
                <span className="dashboard-stat-label">IN THIS GROUP</span>
                <strong>{demoMembers.length} people</strong>
                <small>A long weekend by the coast</small>
              </article>
              <article className="dashboard-stat dashboard-stat-note">
                <div className="stat-note-avatars">
                  {demoMembers.map((member, index) => <span className={`friend-avatar avatar-${index}`} key={member._id}>{member.name[0]}</span>)}
                </div>
                <strong>{balances.simplified.length ? `${balances.simplified.length} balances to settle` : "Everyone’s settled"}</strong>
                <small>Balances update as you add expenses.</small>
              </article>
            </section>

            <section className="demo-group-card">
              <div className="demo-group-cover">
                <img src="https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=1400&q=82" alt="" />
                <div className="demo-group-shade" />
                <div className="demo-group-cover-copy"><span><UsersRound size={14} /> YOUR SAMPLE GROUP</span><h2>Coast weekend</h2><p>Four friends, one shared plan.</p></div>
                <span className="demo-sample-stamp">SAMPLE</span>
              </div>
              <div className="demo-group-footer">
                <div className="member-avatar-stack">{demoMembers.map((member, index) => <span className={`friend-avatar avatar-${index}`} key={member._id}>{member.name[0]}</span>)}</div>
                <span>Alex, Mira, Sam and Riya</span>
                <span className="demo-private-label">PRIVATE TO THIS DEMO</span>
              </div>
            </section>

            <ExpenseInsights expenses={expenses} />
            <TripAssistant
              group={demoGroup}
              users={demoMembers}
              onCreateExpense={addExpense}
              onExpenseAdded={() => {}}
            />
            <ExpenseForm group={demoGroup} users={demoMembers} onCreateExpense={addExpense} onExpenseAdded={() => {}} />
            <BalanceSummary balances={balances} users={demoMembers} />
            <SettleModal group={demoGroup} users={demoMembers} pairwise={balances.pairwise} onRecordPayment={recordPayment} />
            <ExpenseTable expenses={expenses} onDelete={removeExpense} />

            <div className="demo-bottom-cta">
              <div><span className="eyebrow">READY FOR YOUR OWN GROUP?</span><strong>Make it yours when you’re ready.</strong></div>
              <Link to="/login" className="button-primary">Create your account <ArrowUpRight size={15} /></Link>
            </div>
          </div>
        </main>
      </div>
    </>
  );
};

export default DemoDashboardPage;
