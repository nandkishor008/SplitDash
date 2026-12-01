import Group from "../models/Group.js";

export const requireGroupAccess = ({ allowSharedEditor = false, ownerOnly = false } = {}) => async (req, res, next) => {
  const groupId = req.params.groupId || req.body?.groupId;

  try {
    const group = await Group.findById(groupId);
    if (!group) return res.status(404).json({ message: "Group not found." });

    if (req.userId && group.owner.toString() === req.userId) {
      req.group = group;
      req.groupAccess = "owner";
      return next();
    }

    if (ownerOnly) {
      return res.status(403).json({ message: "Only the group owner can do that." });
    }

    const shareToken = req.get("x-group-share-token");
    if (!group.shareEnabled || !shareToken || shareToken !== group.shareToken) {
      return res.status(403).json({ message: "You don't have access to this group." });
    }

    if (allowSharedEditor &&
        (group.sharePermission !== "editor" || !group.sharePermissionConfirmed)) {
      return res.status(403).json({ message: "This shared group is view-only." });
    }

    req.group = group;
    req.groupAccess = "shared";
    return next();
  } catch (error) {
    console.error("Group access check failed:", error);
    return res.status(error.name === "CastError" ? 404 : 500).json({
      message: error.name === "CastError" ? "Group not found." : "Could not verify group access."
    });
  }
};

export const requireGroupOwner = async (req, res, next) => {
  try {
    const group = await Group.findById(req.params.id);
    if (!group) return res.status(404).json({ message: "Group not found." });
    if (!req.userId || group.owner.toString() !== req.userId) {
      return res.status(403).json({ message: "Only the group owner can do that." });
    }

    req.group = group;
    return next();
  } catch (error) {
    console.error("Group owner check failed:", error);
    return res.status(error.name === "CastError" ? 404 : 500).json({
      message: error.name === "CastError" ? "Group not found." : "Could not verify group ownership."
    });
  }
};
