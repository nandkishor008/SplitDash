import React from "react";
import { ArrowDownLeft, ArrowUpRight, CircleCheck, Scale } from "lucide-react";

const BalanceSummary = ({ balances, users = [] }) => {
  const { simplified = [], perUser = [] } = balances || {};

  return (
    <section className="balances-panel" id="balances">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">NO ONE NEEDS TO KEEP SCORE</span>
          <h2>Where things stand</h2>
          <p>One clear view of the group’s balances.</p>
        </div>
        <span className="balance-heading-icon"><Scale size={19} /></span>
      </div>

      <div className="balance-columns">
        <div className="balance-column">
          <div className="balance-subheading">
            <div><h3>By person</h3><span>What each person is owed or owes</span></div>
          </div>
          {perUser.length ? (
            <div className="people-balance-list">
              {perUser.map((row, index) => {
                const person = users.find((friend) => friend._id === row.userId);
                const name = person?.name || "Group member";
                const net = Number(row.owed || 0) - Number(row.owes || 0);
                return (
                  <div className="people-balance-row" key={row.userId}>
                    <span className={`friend-avatar avatar-${index % 5}`}>{name.slice(0, 1).toUpperCase()}</span>
                    <strong>{name}</strong>
                    {net > 0.005 ? (
                      <span className="net-balance positive"><ArrowDownLeft size={14} /> Gets ₹{net.toFixed(2)}</span>
                    ) : net < -0.005 ? (
                      <span className="net-balance negative"><ArrowUpRight size={14} /> Owes ₹{Math.abs(net).toFixed(2)}</span>
                    ) : (
                      <span className="net-balance settled"><CircleCheck size={14} /> Settled</span>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="balance-empty"><CircleCheck size={18} /><span>Add an expense to see the balance take shape.</span></div>
          )}
        </div>

        <div className="balance-column settle-column">
          <div className="balance-subheading">
            <div><h3>To settle</h3><span>Fewer payments, clearer picture</span></div>
            <span className="settle-count">{simplified.length}</span>
          </div>
          {simplified.length ? (
            <div className="settlement-list">
              {simplified.map((item, index) => (
                <div className="settlement-row" key={`${item.from}-${item.to}-${index}`}>
                  <div className="settlement-people">
                    <span>{item.fromName}</span>
                    <ArrowRightIcon />
                    <span>{item.toName}</span>
                  </div>
                  <strong>₹{Number(item.amount).toFixed(2)}</strong>
                </div>
              ))}
            </div>
          ) : (
            <div className="all-settled">
              <span className="settled-check"><CircleCheck size={20} /></span>
              <div><strong>All caught up.</strong><p>There’s nothing to settle right now.</p></div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

const ArrowRightIcon = () => <span className="settlement-arrow">→</span>;

export default BalanceSummary;
