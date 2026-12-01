import React, { useMemo } from "react";
import { ChartNoAxesColumn, PieChart } from "lucide-react";

const categoryDetails = {
  food: { label: "Food & drinks", color: "#d87956" },
  transport: { label: "Transport", color: "#6d8eae" },
  stay: { label: "Stay", color: "#7b9270" },
  shopping: { label: "Shopping", color: "#c6a253" },
  activities: { label: "Activities", color: "#8e78a5" },
  other: { label: "Other", color: "#9b9a8d" },
};

const formatCurrency = (amount) => `₹${amount.toLocaleString("en-IN", {
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
})}`;

const circleLength = 2 * Math.PI * 48;

const ExpenseInsights = ({ expenses = [] }) => {
  const { rows, total, chartSegments } = useMemo(() => {
    const totals = {};
    expenses.forEach((expense) => {
      if (expense.category === "settlement" || expense.description === "Settle up" ||
          expense.description?.startsWith("Settlement payment")) return;
      const category = categoryDetails[expense.category] ? expense.category : "other";
      totals[category] = (totals[category] || 0) + (Number(expense.totalAmount || expense.amount) || 0);
    });

    const totalSpend = Object.values(totals).reduce((sum, amount) => sum + amount, 0);
    let offset = 0;
    const categories = Object.entries(totals)
      .map(([category, amount]) => ({
        category,
        amount,
        percentage: totalSpend ? (amount / totalSpend) * 100 : 0,
        ...categoryDetails[category],
      }))
      .sort((a, b) => b.amount - a.amount);
    const segments = categories.map((row) => {
      const segment = {
        ...row,
        offset,
        dash: totalSpend ? (row.amount / totalSpend) * circleLength : 0,
      };
      offset += (row.amount / totalSpend) * circleLength;
      return segment;
    });
    return { rows: categories, total: totalSpend, chartSegments: segments };
  }, [expenses]);

  return (
    <section className="expense-insights" id="expense-insights" aria-labelledby="expense-insights-title">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">A QUICK LOOK AT THE TRIP</span>
          <h2 id="expense-insights-title">Where the money goes</h2>
          <p>Shared expenses, grouped by category.</p>
        </div>
        <span className="balance-heading-icon"><ChartNoAxesColumn size={19} /></span>
      </div>

      {rows.length ? (
        <div className="insights-content">
          <div className="insights-chart-wrap">
            <svg className="insights-donut" viewBox="0 0 120 120" role="img" aria-label="Spending by category">
              <circle className="insights-donut-track" cx="60" cy="60" r="48" />
              {chartSegments.map((segment) => (
                <circle
                  key={segment.category}
                  className="insights-donut-segment"
                  cx="60"
                  cy="60"
                  r="48"
                  stroke={segment.color}
                  strokeDasharray={`${segment.dash} ${circleLength - segment.dash}`}
                  strokeDashoffset={-segment.offset}
                />
              ))}
            </svg>
            <div className="insights-chart-total">
              <PieChart size={15} />
              <strong>{formatCurrency(total)}</strong>
              <span>total spend</span>
            </div>
          </div>
          <div className="insights-category-list">
            {rows.map((row) => (
              <div className="insights-category-row" key={row.category}>
                <span className="insights-category-dot" style={{ "--category-color": row.color }} />
                <span className="insights-category-name">{row.label}</span>
                <span className="insights-category-bar">
                  <span style={{ width: `${row.percentage}%`, backgroundColor: row.color }} />
                </span>
                <strong>{formatCurrency(row.amount)}</strong>
                <small>{Math.round(row.percentage)}%</small>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <div className="insights-empty">
          <span><ChartNoAxesColumn size={18} /></span>
          <div><strong>Your trip spending will take shape here.</strong><p>Add an expense to see the category breakdown.</p></div>
        </div>
      )}
    </section>
  );
};

export default ExpenseInsights;
