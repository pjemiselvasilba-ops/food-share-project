const express   = require("express");
const cors      = require("cors");
const dotenv    = require("dotenv");
const path      = require("path");
const http      = require("http");
const { Server } = require("socket.io");
const connectDB = require("./config/db");
const Message   = require("./models/Message");
const User      = require("./models/User");
const bcrypt    = require("bcryptjs");
const jwt       = require("jsonwebtoken");

dotenv.config();

const ensureDefaultAdmin = async () => {
  try {
    const existing = await User.findOne({ email: "admin@foodshare.com" });
    if (!existing) {
      const hashed = await bcrypt.hash("admin123", 10);
      await User.create({
        name: "Admin",
        email: "admin@foodshare.com",
        password: hashed,
        role: "Admin",
        isVerified: true,
        verifyToken: null,
      });
      console.log("✅ Default admin account created");
      return;
    }

    if (existing.role !== "Admin") {
      existing.role = "Admin";
      await existing.save();
    }

    const isDefaultPassword = await bcrypt.compare("admin123", existing.password);
    if (!isDefaultPassword) {
      existing.password = await bcrypt.hash("admin123", 10);
      await existing.save();
    }
    console.log("✅ Admin account ready");
  } catch (error) {
    console.error("❌ Admin bootstrap error:", error.message);
  }
};

const app    = express();
const server = http.createServer(app);  // wrap express with http server for socket.io

// ── Socket.io setup ──────────────────────────────────────────
const io = new Server(server, {
  cors: {
    origin:      "http://localhost:5173",
    methods:     ["GET", "POST"],
    credentials: true,
  },
});

// Middleware: verify JWT on socket connection
io.use((socket, next) => {
  const token = socket.handshake.auth?.token;
  if (!token) return next(new Error("Authentication error — no token"));
  try {
    const decoded  = jwt.verify(token, process.env.JWT_SECRET);
    socket.userId = decoded.id;
    socket.role   = decoded.role;
    next();
  } catch {
    next(new Error("Authentication error — invalid token"));
  }
});

// Track online users: userId → socketId
const onlineUsers = new Map();

io.on("connection", (socket) => {
  const userId = socket.userId;
  onlineUsers.set(userId, socket.id);
  console.log(`🟢 Socket connected: ${userId}`);

  // Join personal room so messages can be sent directly
  socket.join(userId);

  // Broadcast online status
  io.emit("onlineUsers", Array.from(onlineUsers.keys()));

  // ── Send message ──────────────────────────────────
  socket.on("sendMessage", async ({ receiverId, message }) => {
    if (!receiverId || !message?.trim()) {
      console.warn("Invalid message data:", { receiverId, message });
      socket.emit("error", { message: "Invalid message data" });
      return;
    }

    try {
      console.log(`📨 New message from ${userId} to ${receiverId}`);
      
      const roomId = Message.getRoomId(userId, receiverId);

      // Save to MongoDB
      const saved = await Message.create({
        senderId:   userId,
        receiverId,
        roomId,
        message:    message.trim(),
      });

      const populated = await saved.populate([
        { path: "senderId",   select: "name role _id" },
        { path: "receiverId", select: "name role _id" },
      ]);

      console.log(`✅ Message saved with ID: ${saved._id}`);

      // Emit to sender
      socket.emit("receiveMessage", populated);

      // Emit to receiver if online
      if (onlineUsers.has(String(receiverId))) {
        console.log(`📬 Sending message to online receiver: ${receiverId}`);
        io.to(String(receiverId)).emit("receiveMessage", populated);
      } else {
        console.log(`📭 Receiver ${receiverId} is offline, message saved for later`);
      }

    } catch (err) {
      console.error("❌ Message send error:", err);
      socket.emit("error", { message: `Failed to send message: ${err.message}` });
    }
  });

  // ── Typing indicator ──────────────────────────────
  socket.on("typing", ({ receiverId }) => {
    if (!receiverId) return;
    if (onlineUsers.has(String(receiverId))) {
      io.to(String(receiverId)).emit("userTyping", { senderId: userId });
    }
  });

  socket.on("stopTyping", ({ receiverId }) => {
    if (!receiverId) return;
    if (onlineUsers.has(String(receiverId))) {
      io.to(String(receiverId)).emit("userStopTyping", { senderId: userId });
    }
  });

  // ── Disconnect ────────────────────────────────────
  socket.on("disconnect", () => {
    onlineUsers.delete(userId);
    io.emit("onlineUsers", Array.from(onlineUsers.keys()));
    console.log(`🔴 Socket disconnected: ${userId}`);
  });
});

// ── Express Middleware ────────────────────────────────────────
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// ── API Routes ────────────────────────────────────────────────
app.use("/api/auth",     require("./routes/authRoutes"));
app.use("/api/food",     require("./routes/foodRoutes"));
app.use("/api/requests", require("./routes/requestRoutes"));
app.use("/api/admin",    require("./routes/adminRoutes"));
// app.use("/api/chat",     require("./routes/chatRoutes"));   // 💬 Chat feature removed

app.get("/", (req, res) => res.json({ message: "🍱 FoodShare API running!" }));

// ── Start server ──────────────────────────────────────────────
const PORT = process.env.PORT || 5000;
connectDB()
  .then(async () => {
    await ensureDefaultAdmin();
    server.listen(PORT, () => console.log(`🚀 Server + Socket.io running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error("❌ Failed to start server:", err.message);
    process.exit(1);
  });
