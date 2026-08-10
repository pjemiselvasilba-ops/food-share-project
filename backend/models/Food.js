const mongoose = require("mongoose");

const foodSchema = new mongoose.Schema(
  {
    foodName: { type: String, required: true, trim: true },
    quantity: { type: String, required: true },
    expiryTime: { type: Date, required: true },
    location: { type: String, required: true },
    image: { type: String, default: "" },
    donorId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    status: {
      type: String,
      enum: ["Available", "Requested", "Collected"],
      default: "Available",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Food", foodSchema);
