const Request = require("../models/Request");
const Food    = require("../models/Food");
const User    = require("../models/User");

// ── Import email utils (all lowercase filename) ───────────────
const {
  sendEmail,
  requestAcceptedEmail,
  foodCollectedEmail,
} = require("../utils/sendemail");

// ── GET /api/requests/available  (NGO) ───────────────────────
exports.getAvailableFood = async (req, res) => {
  try {
    const foods = await Food.find({ status: "Available" })
      .populate("donorId", "name email")
      .sort({ expiryTime: 1 });
    res.status(200).json({ success: true, count: foods.length, foods });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── POST /api/requests/create  (NGO) ─────────────────────────
exports.createRequest = async (req, res) => {
  try {
    const { foodId, note } = req.body;
    if (!foodId) return res.status(400).json({ message: "foodId is required" });

    const food = await Food.findById(foodId);
    if (!food)              return res.status(404).json({ message: "Food not found" });
    if (food.status !== "Available")
      return res.status(400).json({ message: "This food is no longer available" });

    const duplicate = await Request.findOne({ foodId, ngoId: req.user.id, status: "Pending" });
    if (duplicate)
      return res.status(409).json({ message: "You already have a pending request for this food" });

    const request = await Request.create({ foodId, ngoId: req.user.id, note: note || "" });

    food.status = "Requested";
    await food.save();

    res.status(201).json({ success: true, message: "Food requested successfully", request });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── GET /api/requests/my-requests  (NGO) ─────────────────────
exports.myRequests = async (req, res) => {
  try {
    const requests = await Request.find({ ngoId: req.user.id })
      .populate("foodId", "foodName quantity location expiryTime image status")
      .populate("ngoId",  "name email")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: requests.length, requests });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── GET /api/requests/incoming  (Donor) ──────────────────────
exports.incomingRequests = async (req, res) => {
  try {
    const myFoods   = await Food.find({ donorId: req.user.id }).select("_id");
    const myFoodIds = myFoods.map((f) => f._id);
    const requests  = await Request.find({ foodId: { $in: myFoodIds } })
      .populate("foodId", "foodName quantity location expiryTime image status")
      .populate("ngoId",  "name email")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: requests.length, requests });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── PUT /api/requests/:id/accept  (Donor) ────────────────────
// 📧 Sends email to NGO when request is accepted
exports.acceptRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate("foodId")
      .populate("ngoId", "name email");

    if (!request)
      return res.status(404).json({ message: "Request not found" });

    if (request.status !== "Pending")
      return res.status(400).json({ message: `Cannot accept — status is already: ${request.status}` });

    if (String(request.foodId.donorId) !== req.user.id)
      return res.status(403).json({ message: "You are not the donor of this food" });

    // Update request status
    request.status = "Accepted";
    await request.save();

    // Reject all other pending requests for same food
    await Request.updateMany(
      { foodId: request.foodId._id, _id: { $ne: request._id }, status: "Pending" },
      { status: "Rejected" }
    );

    // Get donor name for email
    const donor = await User.findById(req.user.id).select("name");

    // 📧 Send email to NGO
    await sendEmail({
      to:      request.ngoId.email,
      subject: `✅ Your request for "${request.foodId.foodName}" was accepted!`,
      html:    requestAcceptedEmail(
        request.ngoId.name,
        request.foodId.foodName,
        donor.name,
        request.foodId.location,
        request.foodId.expiryTime
      ),
    });

    res.status(200).json({
      success: true,
      message: "Request accepted. Email notification sent to NGO.",
      request,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── PUT /api/requests/:id/reject  (Donor) ────────────────────
exports.rejectRequest = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id).populate("foodId");
    if (!request) return res.status(404).json({ message: "Request not found" });

    if (String(request.foodId.donorId) !== req.user.id)
      return res.status(403).json({ message: "Not authorized" });

    request.status = "Rejected";
    await request.save();

    // Set food back to Available
    await Food.findByIdAndUpdate(request.foodId._id, { status: "Available" });

    res.status(200).json({ success: true, message: "Request rejected. Food is available again." });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── PUT /api/requests/:id/collected  (NGO or Donor) ──────────
// 📧 Sends thank-you email to Donor when food is collected
exports.markCollected = async (req, res) => {
  try {
    const request = await Request.findById(req.params.id)
      .populate("foodId")
      .populate("ngoId", "name email");

    if (!request) return res.status(404).json({ message: "Request not found" });

    if (request.status !== "Accepted")
      return res.status(400).json({ message: "Only accepted requests can be marked as collected" });

    request.status = "Collected";
    await request.save();

    await Food.findByIdAndUpdate(request.foodId._id, { status: "Collected" });

    // Get donor details for thank-you email
    const donor = await User.findById(request.foodId.donorId).select("name email");

    // 📧 Send thank-you email to Donor
    if (donor?.email) {
      await sendEmail({
        to:      donor.email,
        subject: `🎉 Your food "${request.foodId.foodName}" was successfully collected!`,
        html:    foodCollectedEmail(
          donor.name,
          request.foodId.foodName,
          request.ngoId.name
        ),
      });
    }

    res.status(200).json({
      success: true,
      message: "Marked as collected. Thank-you email sent to donor!",
      request,
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── GET /api/requests/expiring  (NGO) ────────────────────────
exports.getExpiringFood = async (req, res) => {
  try {
    const now    = new Date();
    const sixHrs = new Date(now.getTime() + 6 * 60 * 60 * 1000);
    const foods  = await Food.find({
      status:     "Available",
      expiryTime: { $gte: now, $lte: sixHrs },
    })
      .populate("donorId", "name")
      .sort({ expiryTime: 1 });
    res.status(200).json({ success: true, count: foods.length, foods });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// ── GET /api/requests/all  (Admin) ───────────────────────────
exports.getAllRequests = async (req, res) => {
  try {
    const requests = await Request.find()
      .populate("foodId", "foodName quantity location status expiryTime")
      .populate("ngoId",  "name email")
      .sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: requests.length, requests });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};