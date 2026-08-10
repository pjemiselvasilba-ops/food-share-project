const express = require("express");
const router  = express.Router();
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const {
  getAvailableFood,
  createRequest,
  myRequests,
  incomingRequests,
  acceptRequest,
  rejectRequest,
  markCollected,
  getAllRequests,
  getExpiringFood,
} = require("../controllers/requestController");

// NGO routes
router.get("/available",     protect, authorizeRoles("NGO"),   getAvailableFood);
router.post("/create",       protect, authorizeRoles("NGO"),   createRequest);
router.get("/my-requests",   protect, authorizeRoles("NGO"),   myRequests);
router.get("/expiring",      protect, authorizeRoles("NGO"),   getExpiringFood);  // 📱 Expiry alert

// Donor routes
router.get("/incoming",      protect, authorizeRoles("Donor"), incomingRequests);
router.put("/:id/accept",    protect, authorizeRoles("Donor"), acceptRequest);
router.put("/:id/reject",    protect, authorizeRoles("Donor"), rejectRequest);

// Shared
router.put("/:id/collected", protect,                          markCollected);

// Admin
router.get("/all",           protect, authorizeRoles("Admin"), getAllRequests);

module.exports = router;
