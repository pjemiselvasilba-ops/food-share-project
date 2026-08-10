const express = require("express");
const router  = express.Router();
const { protect } = require("../middleware/authMiddleware");
const { getChatHistory, getContacts, getUnreadCount } = require("../controllers/chatController");

router.get("/history/:userId", protect, getChatHistory);
router.get("/contacts",        protect, getContacts);
router.get("/unread-count",    protect, getUnreadCount);

module.exports = router;
