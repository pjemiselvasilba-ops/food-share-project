const Message = require("../models/Message");
const User    = require("../models/User");

// GET /api/chat/history/:userId
// Returns full message history between logged-in user and :userId
exports.getChatHistory = async (req, res) => {
  try {
    console.log(`📜 Getting history between ${req.user.id} and ${req.params.userId}`);
    
    const roomId = Message.getRoomId(req.user.id, req.params.userId);
    const messages = await Message.find({ roomId })
      .populate("senderId",   "_id name role")
      .populate("receiverId", "_id name role")
      .sort({ createdAt: 1 });

    console.log(`Found ${messages.length} messages in room ${roomId}`);

    // Mark all received messages as read
    await Message.updateMany(
      { roomId, receiverId: req.user.id, read: false },
      { read: true }
    );

    res.status(200).json({ success: true, messages });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/chat/contacts
// Returns list of users this user has chatted with + last message
exports.getContacts = async (req, res) => {
  try {
    console.log(`📋 Getting contacts for user: ${req.user.id}`);
    
    // Find all messages involving this user
    const messages = await Message.find({
      $or: [{ senderId: req.user.id }, { receiverId: req.user.id }],
    })
      .populate("senderId",   "_id name role")
      .populate("receiverId", "_id name role")
      .sort({ createdAt: -1 });

    console.log(`Found ${messages.length} messages`);

    // Build unique contact list with last message
    const seen     = new Set();
    const contacts = [];

    for (const msg of messages) {
      if (!msg.senderId || !msg.receiverId) {
        console.warn("Message with missing sender/receiver:", msg._id);
        continue;
      }
      
      const senderId = String(msg.senderId._id);
      const receiverId = String(msg.receiverId._id);
      const currentId = String(req.user.id);
      
      const other = senderId === currentId ? msg.receiverId : msg.senderId;
      const otherId = String(other._id);
      
      if (!seen.has(otherId)) {
        seen.add(otherId);
        const unread = await Message.countDocuments({
          roomId:     msg.roomId,
          receiverId: req.user.id,
          read:       false,
        });
        contacts.push({
          user:        other,
          lastMessage: msg.message,
          lastTime:    msg.createdAt,
          unread,
        });
      }
    }

    res.status(200).json({ success: true, contacts });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};

// GET /api/chat/unread-count
exports.getUnreadCount = async (req, res) => {
  try {
    const count = await Message.countDocuments({
      receiverId: req.user.id,
      read:       false,
    });
    res.status(200).json({ success: true, count });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
};
