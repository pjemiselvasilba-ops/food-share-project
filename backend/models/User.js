const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name:     { type: String, required: true, trim: true },
    email:    { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: true, minlength: 6 },
    role:     { type: String, enum: ["Donor", "NGO", "Admin"], required: true },

    // ── Email Verification ────────────────────────────────────
    isVerified:   { type: Boolean, default: true },
    verifyToken:  { type: String,  default: null  },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);