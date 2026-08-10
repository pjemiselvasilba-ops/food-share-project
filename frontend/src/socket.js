import { io } from "socket.io-client";

// IMPORTANT: Vite's dev proxy (vite.config.js) only proxies "/api" and
// "/uploads" — it does NOT proxy socket.io's "/socket.io" path. If you call
// io() with no URL, it connects to the Vite dev server (5173) instead of
// your Express+Socket.io backend (5000), and the connection silently fails
// (or 404s) with no obvious error in the UI. So we point directly at the
// backend origin instead.
const SOCKET_URL = "http://localhost:5000";

let socket = null;

// Creates (or reuses) a single socket connection authenticated with the
// current user's JWT. Call this once the user is logged in.
export const getSocket = () => {
  const token = localStorage.getItem("token");

  if (!token) {
    console.warn("No token found in localStorage");
    return null;
  }

  // Reuse existing connected socket
  if (socket && socket.connected) {
    console.log("Reusing existing socket connection");
    return socket;
  }

  // If a stale/disconnected socket exists, clean it up first
  if (socket) {
    console.log("Cleaning up stale socket...");
    socket.removeAllListeners();
    socket.disconnect();
  }

  console.log("Creating new socket connection to", SOCKET_URL);
  socket = io(SOCKET_URL, {
    auth: { token },       // matches server.js: socket.handshake.auth?.token
    autoConnect: true,
    reconnection: true,
    reconnectionAttempts: 5,
    reconnectionDelay: 1000,
  });

  // Add connection event listeners for debugging
  socket.on("connect", () => {
    console.log("✅ Socket connected successfully. Socket ID:", socket.id);
  });

  socket.on("connect_error", (err) => {
    console.error("❌ Socket connection error:", err.message);
  });

  socket.on("disconnect", (reason) => {
    console.log("🔌 Socket disconnected:", reason);
  });

  return socket;
};

export const disconnectSocket = () => {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
  }
};