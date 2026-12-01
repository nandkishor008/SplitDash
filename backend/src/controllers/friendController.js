import Friend from "../models/Friend.js";

export const createFriend = async (req, res) => {
  try {
    const name = typeof req.body.name === "string" ? req.body.name.trim() : "";
    if (!name || name.length > 80) {
      return res.status(400).json({ message: "Add a friend name of up to 80 characters." });
    }
    const friend = await Friend.create({ owner: req.userId, name });
    res.status(201).json(friend);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
};

export const getFriendsByOwner = async (req, res) => {
  try {
    const friends = await Friend.find({ owner: req.userId }).sort({ name: 1 });
    res.json(friends);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

export const deleteFriend = async (req, res) => {
  try {
    const { id } = req.params;

    const deleted = await Friend.findOneAndDelete({ _id: id, owner: req.userId });

    if (!deleted) {
      return res.status(404).json({ message: "Friend not found" });
    }

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ message: "Failed to delete friend" });
  }
};