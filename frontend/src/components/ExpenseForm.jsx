import React, { useMemo, useState } from "react";
import { ArrowUpRight, Check, Plus, ReceiptText, X } from "lucide-react";
import axiosClient from "../api/axiosClient";

const categories = [
  ["food", "Food & drinks"],
  ["transport", "Transport"],
  ["stay", "Stay"],
  ["shopping", "Shopping"],
  ["activities", "Activities"],
  ["other", "Other"],
];

const ExpenseForm = ({ group, users, onExpenseAdded, onCreateExpense, open = false, onOpenChange, shareToken }) => {
  const [showModal, setShowModal] = useState(false);
  const [description, setDescription] = useState("");
  const [totalAmount, setTotalAmount] = useState("");
  const [paidBy, setPaidBy] = useState("");
  const [splitType, setSplitType] = useState("EQUAL");
  const [category, setCategory] = useState("food");
  const [participantIds, setParticipantIds] = useState([]);
  const [exactAmounts, setExactAmounts] = useState({});
  const [percentages, setPercentages] = useState({});
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const groupMembers = useMemo(
    () => group?.members?.map((member) => users.find((user) => user._id === member._id) || member) || [],
    [group, users]
  );
  const isOpen = showModal || open;

  const setOpen = (value) => {
    setShowModal(value);
    if (onOpenChange) onOpenChange(value);
    if (!value) setError("");
  };

  const toggleParticipant = (id) => {
    setParticipantIds((selected) => selected.includes(id)
      ? selected.filter((item) => item !== id)
      : [...selected, id]);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    const amount = Number(totalAmount);
    if (!description.trim()) return setError("Give this expense a short description.");
    if (!Number.isFinite(amount) || amount <= 0) return setError("Enter an amount greater than zero.");
    if (!paidBy) return setError("Choose who paid.");
    if (participantIds.length === 0) return setError("Choose at least one person to split this with.");

    const payload = {
      groupId: group._id,
      description: description.trim(),
      totalAmount: amount,
      paidBy,
      category,
      splitType,
      participantIds,
    };

    if (splitType === "EXACT") {
      const amounts = participantIds.map((id) => Number(exactAmounts[id]));
      if (amounts.some((value) => !Number.isFinite(value) || value < 0)) {
        return setError("Enter an amount for everyone in the split.");
      }
      if (Math.round(amounts.reduce((sum, value) => sum + value, 0) * 100) !== Math.round(amount * 100)) {
        return setError("The exact shares need to add up to the expense total.");
      }
      payload.exactAmounts = amounts;
    } else if (splitType === "PERCENT") {
      const shares = participantIds.map((id) => Number(percentages[id]));
      if (shares.some((value) => !Number.isFinite(value) || value < 0)) {
        return setError("Enter a percentage for everyone in the split.");
      }
      if (Math.abs(shares.reduce((sum, value) => sum + value, 0) - 100) > 0.01) {
        return setError("The percentages need to add up to 100%.");
      }
      payload.percentages = shares;
    }

    setIsSaving(true);
    try {
      const expense = onCreateExpense
        ? await onCreateExpense(payload)
        : (await axiosClient.post("/expenses", payload, shareToken
          ? { headers: { "X-Group-Share-Token": shareToken } }
          : undefined)).data;
      onExpenseAdded(expense);
      setOpen(false);
      setDescription("");
      setTotalAmount("");
      setPaidBy("");
      setSplitType("EQUAL");
      setCategory("food");
      setParticipantIds([]);
      setExactAmounts({});
      setPercentages({});
    } catch (requestError) {
      console.error("Could not save expense:", requestError);
      setError(requestError.response?.data?.message || "We couldn’t save that expense. Please try again.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <section className="add-expense-prompt">
        <span className="expense-prompt-icon"><ReceiptText size={19} /></span>
        <span className="expense-prompt-copy">
          <strong>Something to add?</strong>
          <small>Log a shared cost and your group balance updates.</small>
        </span>
        <button type="button" className="button-primary" onClick={() => setOpen(true)}>
          <Plus size={16} /> Add expense <ArrowUpRight size={14} />
        </button>
      </section>

      {isOpen && (
        <div className="modal-backdrop" onClick={() => setOpen(false)}>
          <form className="app-modal expense-modal" onClick={(event) => event.stopPropagation()} onSubmit={handleSubmit}>
            <button type="button" className="modal-close" aria-label="Close" onClick={() => setOpen(false)}><X size={18} /></button>
            <span className="eyebrow">ADD TO {group?.name?.toUpperCase() || "YOUR GROUP"}</span>
            <h2>What did the group spend?</h2>
            <p>Everyone in the group can see this expense and its split.</p>

            <label className="field-label" htmlFor="expense-description">What was it for?</label>
            <input id="expense-description" className="text-field" autoFocus maxLength={120} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="e.g. Dinner at the corner place" />

            <div className="field-grid">
              <div>
                <label className="field-label" htmlFor="expense-amount">Total amount</label>
                <div className="amount-field-wrap">
                  <span>₹</span>
                  <input id="expense-amount" className="text-field" type="number" min="0.01" step="0.01" value={totalAmount} onChange={(event) => setTotalAmount(event.target.value)} placeholder="0.00" />
                </div>
              </div>
              <div>
                <label className="field-label" htmlFor="expense-payer">Paid by</label>
                <select id="expense-payer" className="text-field" value={paidBy} onChange={(event) => setPaidBy(event.target.value)}>
                  <option value="">Choose a person</option>
                  {groupMembers.map((member) => <option key={member._id} value={member._id}>{member.name}</option>)}
                </select>
              </div>
            </div>

            <label className="field-label" htmlFor="expense-category">A little context</label>
            <select id="expense-category" className="text-field category-select" value={category} onChange={(event) => setCategory(event.target.value)}>
              {categories.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
            </select>

            <div className="expense-form-divider" />
            <div className="split-heading">
              <div><label className="field-label">How should it split?</label><small>Pick the fairest way for this bill.</small></div>
            </div>
            <div className="split-picker">
              {[["EQUAL", "Evenly"], ["EXACT", "By amount"], ["PERCENT", "By percent"]].map(([value, label]) => (
                <button type="button" key={value} className={`split-choice ${splitType === value ? "selected" : ""}`} onClick={() => setSplitType(value)}>
                  {splitType === value && <Check size={14} />} {label}
                </button>
              ))}
            </div>

            <label className="field-label participant-label">Who shared it?</label>
            <div className="participant-picker">
              {groupMembers.map((member, index) => (
                <button
                  type="button"
                  className={`participant-choice ${participantIds.includes(member._id) ? "selected" : ""}`}
                  key={member._id}
                  aria-pressed={participantIds.includes(member._id)}
                  onClick={() => toggleParticipant(member._id)}
                >
                  <span className={`friend-avatar avatar-${index % 5}`}>{member.name?.slice(0, 1)?.toUpperCase()}</span>
                  <span>{member.name}</span>
                  {participantIds.includes(member._id) && <Check size={14} />}
                </button>
              ))}
            </div>

            {splitType !== "EQUAL" && participantIds.length > 0 && (
              <div className="split-values">
                {participantIds.map((id) => {
                  const person = groupMembers.find((member) => member._id === id);
                  const isPercent = splitType === "PERCENT";
                  return (
                    <label className="split-value-row" key={id}>
                      <span>{person?.name}</span>
                      <span className="split-input-wrap">
                        <input
                          className="text-field"
                          type="number"
                          min="0"
                          step={isPercent ? "0.01" : "0.01"}
                          value={(isPercent ? percentages[id] : exactAmounts[id]) || ""}
                          onChange={(event) => (isPercent
                            ? setPercentages((previous) => ({ ...previous, [id]: event.target.value }))
                            : setExactAmounts((previous) => ({ ...previous, [id]: event.target.value })))}
                        />
                        <small>{isPercent ? "%" : "₹"}</small>
                      </span>
                    </label>
                  );
                })}
              </div>
            )}

            {error && <div className="form-error" role="alert">{error}</div>}
            <div className="modal-actions expense-modal-actions">
              <span className="modal-footnote">Changes are visible to the group.</span>
              <button type="button" className="button-quiet" onClick={() => setOpen(false)}>Cancel</button>
              <button type="submit" className="button-primary" disabled={isSaving}>
                {isSaving ? "Saving…" : "Save expense"} <ArrowUpRight size={15} />
              </button>
            </div>
          </form>
        </div>
      )}
    </>
  );
};

export default ExpenseForm;
