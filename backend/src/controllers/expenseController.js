import Expense from "../models/Expense.js";
import Group from "../models/Group.js";
import { calculateSplits } from "../utils/calculateSplits.js";

export const createExpense = async (req, res) => {
  try {
    const {
      groupId,
      description,
      paidBy,
      totalAmount,
      splitType,
      category = "other",
      participantIds,
      exactAmounts,
      percentages
    } = req.body;

    const categories = ["food", "transport", "stay", "shopping", "activities", "other"];
    const rawAmount = Number(totalAmount);
    const cleanDescription = typeof description === "string" ? description.trim() : "";

    if (!cleanDescription || cleanDescription.length > 120) {
      return res.status(400).json({ message: "Add a description of up to 120 characters." });
    }

    if (!Number.isFinite(rawAmount) || rawAmount <= 0) {
      return res.status(400).json({ message: "Enter an expense amount greater than zero." });
    }
    const amount = Number(rawAmount.toFixed(2));

    if (!categories.includes(category)) {
      return res.status(400).json({ message: "Choose a valid expense category." });
    }

    if (!Array.isArray(participantIds) || participantIds.length === 0) {
      return res.status(400).json({ message: "Choose at least one participant." });
    }

    const group = req.group;
    if (!group) return res.status(404).json({ message: "Group not found" });

    const groupMemberIds = new Set(group.members.map((memberId) => memberId.toString()));
    const uniqueParticipantIds = new Set(participantIds.map(String));
    if (uniqueParticipantIds.size !== participantIds.length ||
        participantIds.some((participantId) => !groupMemberIds.has(String(participantId)))) {
      return res.status(400).json({ message: "Participants must be unique members of this group." });
    }

    if (!paidBy || !groupMemberIds.has(String(paidBy))) {
      return res.status(400).json({ message: "The payer must be a member of this group." });
    }

    const splits = calculateSplits({
      splitType,
      totalAmount: amount,
      participantIds,
      exactAmounts: exactAmounts || [],
      percentages: percentages || []
    });

    const expense = await Expense.create({
      group: groupId,
      description: cleanDescription,
      paidBy,
      totalAmount: amount,
      category,
      splitType,
      participants: splits
    });

    res.status(201).json(expense);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const getExpensesByGroup = async (req, res) => {
  try {
    const { groupId } = req.params;
    const expenses = await Expense.find({ group: groupId })
      .populate("paidBy", "name")
      .populate("participants.user", "name")
      .sort({ createdAt: -1 });

    const safeExpenses = expenses.map(e => {
      const doc = e.toObject(); 

      
      if (!doc.paidBy) {
        doc.paidBy = { _id: "deleted", name: "Unknown/Deleted User" };
      }

      doc.participants = doc.participants.map(p => ({
        ...p,
        user: p.user || { _id: "deleted", name: "Unknown/Deleted User" }
      }));

      return doc;
    });

    res.json(safeExpenses);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteExpense = async (req, res) => {
  try {
    const { id } = req.params;
    const expense = await Expense.findById(id);
    if (!expense) {
      return res.status(404).json({ message: "Expense not found" });
    }
    const group = await Group.findOne({ _id: expense.group, owner: req.userId });
    if (!group) {
      return res.status(403).json({ message: "Only the group owner can delete expenses." });
    }

    await expense.deleteOne();
    return res.json({ message: "Expense deleted" });
  } catch (err) {
    console.error("Expense deletion error:", err);
    return res.status(500).json({ message: "Could not delete the expense." });
  }
};