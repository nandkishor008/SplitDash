import React, { useMemo, useState } from "react";
import { ArrowDownLeft, ArrowRight, Check, CircleDollarSign, X } from "lucide-react";
import axiosClient from "../api/axiosClient";

const SettleModal = ({ group, users = [], pairwise = {}, onAfterSettle, onRecordPayment }) => {
  const [show, setShow] = useState(false);
  const [fromUser, setFromUser] = useState("");
  const [toUser, setToUser] = useState("");
  const [amount, setAmount] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const userName = (id) => users.find((user) => user._id === id)?.name
    || group?.members?.find((member) => member._id === id)?.name
    || "Unknown";

  const validReceivers = useMemo(() => {
    if (!fromUser) return [];
    return (group?.members || []).filter((member) => {
      const due = Number(pairwise[`${fromUser}_${member._id}`] || 0);
      return member._id !== fromUser && due > 0;
    });
  }, [fromUser, group, pairwise]);

  const maxDue = fromUser && toUser ? Number(pairwise[`${fromUser}_${toUser}`] || 0) : 0;

  const closeModal = () => {
    setShow(false);
    setFromUser("");
    setToUser("");
    setAmount("");
    setSuccessMsg("");
    setErrorMsg("");
  };

  const handleRecordPayment = async (event) => {
    event.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");
    const paidAmount = Number(amount);

    if (!fromUser || !toUser || !group?._id) {
      setErrorMsg("Choose who is paying and who is receiving.");
      return;
    }
    if (!Number.isFinite(paidAmount) || paidAmount <= 0) {
      setErrorMsg("Enter an amount greater than zero.");
      return;
    }
    if (paidAmount > maxDue + 0.0001) {
      setErrorMsg(`The most ${userName(fromUser)} owes ${userName(toUser)} is ₹${maxDue.toFixed(2)}.`);
      return;
    }

    setIsSaving(true);
    try {
      const payment = {
        groupId: group._id,
        fromFriendId: fromUser,
        toFriendId: toUser,
        amount: paidAmount,
      };
      const response = onRecordPayment
        ? await onRecordPayment(payment)
        : (await axiosClient.post("/balances/payment", payment)).data;
      if (onAfterSettle) await onAfterSettle();
      setSuccessMsg(response.data?.message || `Payment recorded: ₹${paidAmount.toFixed(2)}.`);
      setAmount("");
    } catch (requestError) {
      console.error("Could not record settlement:", requestError);
      setErrorMsg(requestError.response?.data?.message || "We couldn’t record that payment. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <section className="settle-prompt">
        <span className="settle-prompt-icon"><CircleDollarSign size={19} /></span>
        <span className="settle-prompt-copy"><strong>Paid someone back?</strong><small>Record it here to keep the shared balance current.</small></span>
        <button type="button" className="button-quiet" onClick={() => setShow(true)}>
          Record a payment <ArrowRight size={15} />
        </button>
      </section>

      {show && (
        <div className="modal-backdrop" onClick={closeModal}>
          <form className="app-modal settle-modal" onClick={(event) => event.stopPropagation()} onSubmit={handleRecordPayment}>
            <button type="button" className="modal-close" aria-label="Close" onClick={closeModal}><X size={18} /></button>
            <span className="eyebrow">KEEP THE GROUP BALANCE TRUE</span>
            <h2>Record a payment</h2>
            <p>This records a payment that happened outside SplitDash, like cash or a bank transfer.</p>

            <div className="field-grid">
              <div>
                <label className="field-label" htmlFor="settle-from">Who paid?</label>
                <select
                  id="settle-from"
                  className="text-field"
                  value={fromUser}
                  onChange={(event) => {
                    setFromUser(event.target.value);
                    setToUser("");
                    setAmount("");
                    setErrorMsg("");
                  }}
                >
                  <option value="">Choose a person</option>
                  {(group?.members || []).map((member) => <option key={member._id} value={member._id}>{member.name}</option>)}
                </select>
              </div>
              <div>
                <label className="field-label" htmlFor="settle-to">Who received it?</label>
                <select
                  id="settle-to"
                  className="text-field"
                  value={toUser}
                  disabled={!fromUser}
                  onChange={(event) => {
                    setToUser(event.target.value);
                    setAmount("");
                    setErrorMsg("");
                  }}
                >
                  <option value="">{fromUser ? "Choose a person" : "Choose payer first"}</option>
                  {validReceivers.map((member) => (
                    <option key={member._id} value={member._id}>
                      {member.name} · owes ₹{Number(pairwise[`${fromUser}_${member._id}`]).toFixed(2)}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {fromUser && toUser && maxDue > 0 && (
              <div className="due-reminder"><ArrowDownLeft size={16} /><span>{userName(fromUser)} owes {userName(toUser)}</span><strong>₹{maxDue.toFixed(2)}</strong></div>
            )}

            <label className="field-label" htmlFor="settle-amount">Amount paid</label>
            <div className="amount-field-wrap">
              <span>₹</span>
              <input id="settle-amount" className="text-field" type="number" min="0.01" max={maxDue || undefined} step="0.01" value={amount} onChange={(event) => setAmount(event.target.value)} placeholder={maxDue > 0 ? `Up to ${maxDue.toFixed(2)}` : "0.00"} disabled={!toUser} />
            </div>

            {errorMsg && <div className="form-error" role="alert">{errorMsg}</div>}
            {successMsg && <div className="form-success" role="status"><Check size={16} />{successMsg}</div>}
            <div className="modal-actions">
              <button type="button" className="button-quiet" onClick={closeModal}>Done</button>
              <button type="submit" className="button-primary" disabled={isSaving || !toUser || !amount}>
                {isSaving ? "Recording…" : "Record payment"} <ArrowRight size={15} />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};

export default SettleModal;
