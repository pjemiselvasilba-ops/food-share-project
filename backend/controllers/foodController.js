const Food = require("../models/Food");
const path = require("path");

// POST /api/food/add  (Donor only)
exports.addFood = async (req, res) => {
  try {
    const { foodName, quantity, expiryTime, location } = req.body;
    if (!foodName || !quantity || !expiryTime || !location)
      return res.status(400).json({ message: "All fields are required" });

    const image = req.file ? `/uploads/${req.file.filename}` : "";

    const food = await Food.create({
      foodName,
      quantity,
      expiryTime,
      location,
      image,
      donorId: req.user.id,
    });

    res.status(201).json({ message: "Food added successfully", food });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// GET /api/food/my-donations  (Donor only)
exports.myDonations = async (req, res) => {
  try {
    const foods = await Food.find({ donorId: req.user.id }).sort({ createdAt: -1 });
    res.status(200).json({ foods });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// GET /api/food/available  (NGO only)
exports.availableFood = async (req, res) => {
  try {
    const foods = await Food.find({ status: "Available" })
      .populate("donorId", "name email")
      .sort({ expiryTime: 1 });
    res.status(200).json({ foods });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// GET /api/food/all  (Admin only)
exports.getAllFood = async (req, res) => {
  try {
    const foods = await Food.find().populate("donorId", "name email").sort({ createdAt: -1 });
    res.status(200).json({ foods });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// DELETE /api/food/:id  (Admin only)
exports.deleteFood = async (req, res) => {
  try {
    await Food.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Food record deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};
