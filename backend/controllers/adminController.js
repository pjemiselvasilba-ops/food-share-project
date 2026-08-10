const User    = require("../models/User");
const Food    = require("../models/Food");
const Request = require("../models/Request");

/* ─────────────────────────────────────────
   MODULE 4 — Admin Dashboard
───────────────────────────────────────── */

// ── GET /api/admin/stats
// Dashboard cards: total users, donations, requests, collected
exports.getStats = async (req, res) => {
  try {
    const [totalUsers, totalDonations, totalRequests, collectedFoods, availableFoods, pendingRequests] =
      await Promise.all([
        User.countDocuments(),
        Food.countDocuments(),
        Request.countDocuments(),
        Food.countDocuments({ status: "Collected" }),
        Food.countDocuments({ status: "Available" }),
        Request.countDocuments({ status: "Pending" }),
      ]);

    // Role breakdown
    const donors = await User.countDocuments({ role: "Donor" });
    const ngos   = await User.countDocuments({ role: "NGO" });

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalDonations,
        totalRequests,
        collectedFoods,
        availableFoods,
        pendingRequests,
        donors,
        ngos,
      },
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── GET /api/admin/users
// View all registered users (without passwords)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: users.length, users });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── DELETE /api/admin/users/:id
// Delete a user account
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    await User.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: `User "${user.name}" deleted successfully` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── GET /api/admin/donations
// View all food donations
exports.getAllDonations = async (req, res) => {
  try {
    const foods = await Food.find()
      .populate("donorId", "name email")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: foods.length, foods });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── DELETE /api/admin/donations/:id
// Delete a specific food record
exports.deleteDonation = async (req, res) => {
  try {
    const food = await Food.findById(req.params.id);
    if (!food) return res.status(404).json({ message: "Food record not found" });

    await Food.findByIdAndDelete(req.params.id);
    // Also delete related requests
    await Request.deleteMany({ foodId: req.params.id });

    res.status(200).json({ success: true, message: `Food "${food.foodName}" deleted` });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── GET /api/admin/requests
// View all requests
exports.getAllRequests = async (req, res) => {
  try {
    const requests = await Request.find()
      .populate("foodId", "foodName quantity location status")
      .populate("ngoId",  "name email")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: requests.length, requests });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── DELETE /api/admin/inactive
// Delete expired food that was never collected
exports.deleteInactive = async (req, res) => {
  try {
    const now = new Date();

    // Find expired food that is still Available (never claimed)
    const expiredFoods = await Food.find({
      expiryTime: { $lt: now },
      status: "Available",
    }).select("_id");

    const expiredIds = expiredFoods.map((f) => f._id);

    // Delete their orphan requests too
    await Request.deleteMany({ foodId: { $in: expiredIds } });
    const result = await Food.deleteMany({ _id: { $in: expiredIds } });

    res.status(200).json({
      success: true,
      message: `${result.deletedCount} inactive / expired food records deleted`,
      deletedCount: result.deletedCount,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
