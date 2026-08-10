const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");
const {
  addFood, myDonations, availableFood, getAllFood, deleteFood,
} = require("../controllers/foodController");

// Multer config for image uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, "uploads/"),
  filename: (req, file, cb) =>
    cb(null, `food_${Date.now()}${path.extname(file.originalname)}`),
});
const upload = multer({ storage });

router.post("/add", protect, authorizeRoles("Donor"), upload.single("image"), addFood);
router.get("/my-donations", protect, authorizeRoles("Donor"), myDonations);
router.get("/available", protect, authorizeRoles("NGO"), availableFood);
router.get("/all", protect, authorizeRoles("Admin"), getAllFood);
router.delete("/:id", protect, authorizeRoles("Admin"), deleteFood);

module.exports = router;
