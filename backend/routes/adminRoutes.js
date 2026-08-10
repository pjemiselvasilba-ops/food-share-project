const express = require("express");
const router  = express.Router();
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const {
  getStats,
  getAllUsers,
  deleteUser,
  getAllDonations,
  deleteDonation,
  getAllRequests,
  deleteInactive,
} = require("../controllers/adminController");

const admin = [protect, authorizeRoles("Admin")];

router.get("/stats",              ...admin, getStats);
router.get("/users",              ...admin, getAllUsers);
router.delete("/users/:id",       ...admin, deleteUser);
router.get("/donations",          ...admin, getAllDonations);
router.delete("/donations/:id",   ...admin, deleteDonation);
router.get("/requests",           ...admin, getAllRequests);
router.delete("/inactive",        ...admin, deleteInactive);

module.exports = router;
