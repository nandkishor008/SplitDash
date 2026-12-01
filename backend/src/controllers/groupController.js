import Group from "../models/Group.js";
import Expense from "../models/Expense.js";
import Friend from "../models/Friend.js";
import crypto from "crypto";

// --- Standard CRUD ---

export const createGroup = async (req, res) => {
  try {
    const { name, memberIds } = req.body;
    const cleanName = typeof name === "string" ? name.trim() : "";
    if (!cleanName || cleanName.length > 80) {
      return res.status(400).json({ message: "Add a group name of up to 80 characters." });
    }
    if (!Array.isArray(memberIds) || memberIds.length === 0) {
      return res.status(400).json({ message: "Add at least one friend to the group." });
    }

    const uniqueMemberIds = new Set(memberIds.map(String));
    if (uniqueMemberIds.size !== memberIds.length) {
      return res.status(400).json({ message: "A friend can only be added to the group once." });
    }

    const ownedFriends = await Friend.find({
      _id: { $in: memberIds },
      owner: req.userId
    }).select("_id");
    if (ownedFriends.length !== memberIds.length) {
      return res.status(400).json({ message: "Groups can only include friends in your account." });
    }

    const group = await Group.create({
      owner: req.userId,
      name: cleanName,
      members: [...uniqueMemberIds],
      // Default share settings are handled by the Schema now
    });
    await group.populate("members", "name");
    res.status(201).json(group);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const getGroups = async (req, res) => {
  try {
    const groups = await Group.find({ owner: req.userId })
      .populate("members", "name")
      .sort({ createdAt: -1 });
    res.json(groups);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const getGroupById = async (req, res) => {
  try {
    await req.group.populate("members", "name");
    res.json(req.group);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteGroup = async (req, res) => {
  try {
    await Expense.deleteMany({ group: req.group._id });
    await req.group.deleteOne();
    res.json({ success: true, message: "Group deleted successfully" });
  } catch (err) {
    console.error("Group deletion error:", err);
    res.status(500).json({ message: err.message || "Failed to delete group" });
  }
};

// ---  Share System Logic ---

export const getGroupByShareToken = async (req, res) => {
  try {
    const group = await Group.findOne({ shareToken: req.params.token })
      .populate("members", "name");

    if (!group) {
      return res.status(404).json({ message: "Link invalid" });
    }
    
    if (!group.shareEnabled) {
      return res.status(403).json({ message: "Sharing is disabled for this group" });
    }

    const sharedGroup = group.toObject();
    if (!group.sharePermissionConfirmed) sharedGroup.sharePermission = "viewer";
    res.json(sharedGroup);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const regenerateShareLink = async (req, res) => {
  try {
    req.group.shareToken = crypto.randomBytes(16).toString("hex");
    await req.group.save();

    res.json({ shareToken: req.group.shareToken });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const updateShareSettings = async (req, res) => {
  try {
    const { shareEnabled, sharePermission } = req.body;
    const updates = {};

    if (shareEnabled !== undefined) {
      if (typeof shareEnabled !== "boolean") {
        return res.status(400).json({ message: "Sharing must be enabled or disabled." });
      }
      updates.shareEnabled = shareEnabled;
    }

    if (sharePermission !== undefined && !["viewer", "editor"].includes(sharePermission)) {
      return res.status(400).json({ message: "Invalid permission level" });
    }
    if (sharePermission !== undefined) {
      updates.sharePermission = sharePermission;
      updates.sharePermissionConfirmed = true;
    }
    if (Object.keys(updates).length === 0) {
      return res.status(400).json({ message: "Choose a share setting to update." });
    }

    Object.assign(req.group, updates);
    await req.group.save();
    res.json(req.group);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};