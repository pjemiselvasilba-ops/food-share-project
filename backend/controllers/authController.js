const bcrypt = require("bcryptjs");
const jwt    = require("jsonwebtoken");
const User   = require("../models/User");

// ── Generate JWT ──────────────────────────────────────────────
const generateToken = (user) =>
  jwt.sign(
    { id: user._id, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "7d" }
  );

// ══════════════════════════════════════════════════════════════
// POST /api/auth/signup
// ══════════════════════════════════════════════════════════════
exports.signup = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // ── Validation ────────────────────────────────────────────
    if (!name || !email || !password || !role)
      return res.status(400).json({ message: "All fields are required" });

    if (!["Donor", "NGO"].includes(role))
      return res.status(400).json({ message: "Role must be Donor or NGO" });

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email))
      return res.status(400).json({ message: "Please enter a valid email address" });

    if (password.length < 6)
      return res.status(400).json({ message: "Password must be at least 6 characters" });

    // ── Check duplicate ───────────────────────────────────────
    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(409).json({ message: "Email is already registered" });
    }

    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashed,
      role,
      isVerified: true,
      verifyToken: null,
    });

    res.status(201).json({
      message: "Registration successful. You can now log in.",
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });

  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

// Email verification is no longer required.
exports.verifyEmail = (req, res) => {
  res.status(410).json({ message: "Email verification is no longer required" });
};

// ══════════════════════════════════════════════════════════════
// POST /api/auth/login
// ══════════════════════════════════════════════════════════════
exports.login = async (req, res) => {
  try {
    const { email, password, role } = req.body;

    if (!email || !password)
      return res.status(400).json({ message: "Email and password are required" });

    const user = await User.findOne({ email });
    if (!user)
      return res.status(401).json({ message: "Invalid email or password" });

    // ── Role check (for separate login pages) ─────────────────
    if (role && user.role !== role)
      return res.status(403).json({
        message: `This account is registered as ${user.role}, not ${role}. Please use the correct login page.`,
      });

    // ── Password check ────────────────────────────────────────
    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return res.status(401).json({ message: "Invalid email or password" });

    const token = generateToken(user);

    res.status(200).json({
      message: "Login successful",
      token,
      user: { id: user._id, name: user.name, email: user.email, role: user.role },
    });

  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

exports.resendVerification = (req, res) => {
  res.status(410).json({ message: "Email verification is no longer required" });
};

// ══════════════════════════════════════════════════════════════
// POST /api/auth/logout
// ══════════════════════════════════════════════════════════════
exports.logout = (req, res) => {
  res.status(200).json({ message: "Logged out successfully" });
};

// ══════════════════════════════════════════════════════════════
// GET /api/auth/profile  (protected)
// ══════════════════════════════════════════════════════════════
exports.getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password -verifyToken");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json({ user });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
};