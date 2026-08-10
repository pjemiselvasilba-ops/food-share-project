const mongoose = require("mongoose");

const messageSchema = new mongoose.Schema(
  {
    senderId:   { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    receiverId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    roomId:     { type: String, required: true }, // "userId1_userId2" sorted
    message:    { type: String, required: true, trim: true },
    read:       { type: Boolean, default: false },
  },
  { timestamps: true }
);

// roomId is always the two user IDs sorted alphabetically so both sides get same room
messageSchema.statics.getRoomId = (id1, id2) =>
  [String(id1), String(id2)].sort().join("_");

module.exports = mongoose.model("Message", messageSchema);
