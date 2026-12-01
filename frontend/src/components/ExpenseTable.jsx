import React, { useMemo, useState } from "react";
import { ArrowDownToLine, Search, Trash2 } from "lucide-react";

const categoryLabels = {
  food: "Food",
  transport: "Transport",
  stay: "Stay",
  shopping: "Shopping",
  activities: "Activities",
  other: "Other",
  settlement: "Settlement",
};

const escapeCsv = (value) => `"${String(value ?? "").replace(/"/g, '""')}"`;

const ExpenseTable = ({ expenses = [], onDelete, isShared }) => {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("all");

  const visibleExpenses = useMemo(() => {
    const search = query.trim().toLowerCase();
    return expenses.filter((expense) => {
      const currentCategory = expense.category || "other";
      const matchesCategory = category === "all" || currentCategory === category;
      const participants = (expense.participants || []).map((participant) => participant.user?.name).join(" ");
      const matchesSearch = !search || [
        expense.description,
        expense.paidBy?.name,
        participants,
        categoryLabels[currentCategory],
      ].join(" ").toLowerCase().includes(search);
      return matchesCategory && matchesSearch;
    });
  }, [expenses, query, category]);

  const downloadCsv = () => {
    const rows = [
      ["Description", "Category", "Paid by", "Amount", "Split", "Participants", "Date"],
      ...visibleExpenses.map((expense) => [
        expense.description,
        categoryLabels[expense.category || "other"],
        expense.paidBy?.name || "Unknown",
        Number(expense.totalAmount || 0).toFixed(2),
        expense.splitType,
        (expense.participants || []).map((participant) => participant.user?.name || "Unknown").join(", "),
        expense.createdAt ? new Date(expense.createdAt).toLocaleDateString("en-IN") : "",
      ]),
    ];
    const csv = `\uFEFF${rows.map((row) => row.map(escapeCsv).join(",")).join("\r\n")}`;
    const link = document.createElement("a");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    link.href = url;
    link.download = "splitdash-expenses.csv";
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  };

  return (
    <section className="expenses-panel" id="expenses">
      <div className="panel-heading expense-list-heading">
        <div>
          <span className="eyebrow">THE RUNNING TOTAL</span>
          <h2>Expenses</h2>
          <p>Every shared cost, with the details attached.</p>
        </div>
        <div className="expense-tools">
          <label className="table-search">
            <Search size={15} />
            <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search expenses" aria-label="Search expenses" />
          </label>
          <select className="table-category-filter" value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter by category">
            <option value="all">All categories</option>
            {Object.entries(categoryLabels).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
          </select>
          <button type="button" className="export-button" onClick={downloadCsv} disabled={visibleExpenses.length === 0}>
            <ArrowDownToLine size={15} /><span>Export</span>
          </button>
        </div>
      </div>

      <div className="expenses-table-wrap">
        <table className="expenses-table">
          <thead>
            <tr>
              <th>Expense</th>
              <th>Paid by</th>
              <th>People in</th>
              <th>Split</th>
              <th className="amount-cell">Amount</th>
              {onDelete && <th aria-label="Actions" />}
            </tr>
          </thead>
          <tbody>
            {visibleExpenses.length === 0 ? (
              <tr><td className="table-empty-cell" colSpan={onDelete ? 6 : 5}>
                {expenses.length ? "No expenses match those filters." : "Nothing here yet. Add the first shared expense to get started."}
              </td></tr>
            ) : visibleExpenses.map((expense) => {
              const currentCategory = expense.category || "other";
              const date = expense.createdAt && new Date(expense.createdAt);
              return (
                <tr key={expense._id}>
                  <td>
                    <div className="expense-name-cell">
                      <span className={`category-dot category-${currentCategory}`} />
                      <span><strong>{expense.description}</strong><small>{date && !Number.isNaN(date.getTime()) ? date.toLocaleDateString("en-IN", { day: "numeric", month: "short" }) : "Recently added"}</small></span>
                    </div>
                  </td>
                  <td><span className="paid-by-cell">{expense.paidBy?.name || "Unknown"}</span></td>
                  <td>
                    <div className="expense-participants">
                      {(expense.participants || []).slice(0, 3).map((participant, index) => (
                        <span className={`friend-avatar avatar-${index % 5}`} title={participant.user?.name || "Group member"} key={participant.user?._id || index}>
                          {participant.user?.name?.slice(0, 1)?.toUpperCase() || "?"}
                        </span>
                      ))}
                      {(expense.participants || []).length > 3 && <span className="participant-overflow">+{expense.participants.length - 3}</span>}
                    </div>
                  </td>
                  <td><span className={`split-tag split-${(expense.splitType || "equal").toLowerCase()}`}>{expense.splitType || "EQUAL"}</span></td>
                  <td className="amount-cell"><strong>₹{Number(expense.totalAmount || 0).toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></td>
                  {onDelete && (
                    <td className="expense-action-cell">
                      <button type="button" className="delete-expense-button" onClick={() => onDelete(expense._id)} aria-label={`Delete ${expense.description}`} title="Delete expense">
                        <Trash2 size={15} />
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="expense-table-footer">
        <span>Showing {visibleExpenses.length} of {expenses.length} {expenses.length === 1 ? "expense" : "expenses"}</span>
        {isShared && <span>Shared group · changes appear for everyone</span>}
      </div>
    </section>
  );
};

export default ExpenseTable;
