import React, { useEffect, useState, useRef } from "react";
import { io } from "socket.io-client";
import API from "../../api/axios";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";

let socket = null;

const ChatBox = () => {
  const { user }  = useAuth();
  const { dark }  = useTheme();
  const [contacts, setContacts]   = useState([]);
  const [selected, setSelected]   = useState(null); // selected contact
  const [messages, setMessages]   = useState([]);
  const [input, setInput]         = useState("");
  const [typing, setTyping]       = useState(false);
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [loading, setLoading]     = useState(false);
  const [sending, setSending]     = useState(false);
  const bottomRef = useRef(null);
  const typingTimeout = useRef(null);

  // ── Connect socket once ────────────────────────────────────
  useEffect(() => {
    const token = localStorage.getItem("token");
    socket = io("http://localhost:5000", { auth: { token } });

    socket.on("receiveMessage", (msg) => {
      setMessages((prev) => {
        // Avoid duplicates
        if (prev.find((m) => m._id === msg._id)) return prev;
        return [...prev, msg];
      });
    });

    socket.on("onlineUsers", (users) => setOnlineUsers(users));
    socket.on("userTyping",   ({ senderId }) => {
      if (selected && senderId === selected._id) setTyping(true);
    });
    socket.on("userStopTyping", ({ senderId }) => {
      if (selected && senderId === selected._id) setTyping(false);
    });

    return () => { socket?.disconnect(); };
  }, []);

  // Update typing listener when selected changes
  useEffect(() => {
    if (!socket) return;
    socket.off("userTyping");
    socket.off("userStopTyping");
    socket.on("userTyping",   ({ senderId }) => { if (senderId === selected?._id) setTyping(true); });
    socket.on("userStopTyping", ({ senderId }) => { if (senderId === selected?._id) setTyping(false); });
  }, [selected]);

  // ── Load contacts ──────────────────────────────────────────
  useEffect(() => {
    API.get("/chat/contacts")
      .then((res) => setContacts(res.data.contacts))
      .catch(() => {});
  }, []);

  // ── Load chat history when contact selected ────────────────
  useEffect(() => {
    if (!selected) return;
    setLoading(true);
    setMessages([]);
    setTyping(false);
    API.get(`/chat/history/${selected._id}`)
      .then((res) => setMessages(res.data.messages))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [selected]);

  // ── Auto scroll to bottom ──────────────────────────────────
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  // ── Send message ───────────────────────────────────────────
  const sendMessage = () => {
    if (!input.trim() || !selected || !socket) return;
    setSending(true);
    socket.emit("sendMessage", { receiverId: selected._id, message: input.trim() });
    setInput("");
    setSending(false);
    socket.emit("stopTyping", { receiverId: selected._id });
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  const handleInputChange = (e) => {
    setInput(e.target.value);
    if (!selected || !socket) return;
    socket.emit("typing", { receiverId: selected._id });
    clearTimeout(typingTimeout.current);
    typingTimeout.current = setTimeout(() => {
      socket.emit("stopTyping", { receiverId: selected._id });
    }, 1500);
  };

  const formatTime = (date) =>
    new Date(date).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const isOnline = (userId) => onlineUsers.includes(userId);

  // ── Styles (dark-aware) ────────────────────────────────────
  const S = {
    container: {
      display: "flex", height: "calc(100vh - 64px)",
      maxWidth: "1100px", margin: "0 auto", padding: "20px",
      gap: "16px",
    },
    sidebar: {
      width: "280px", flexShrink: 0,
      background: dark ? "#1E293B" : "white",
      borderRadius: "16px", padding: "16px",
      boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
      display: "flex", flexDirection: "column",
      border: dark ? "1px solid #334155" : "none",
    },
    chatArea: {
      flex: 1, background: dark ? "#1E293B" : "white",
      borderRadius: "16px", boxShadow: "0 4px 20px rgba(0,0,0,0.08)",
      display: "flex", flexDirection: "column", overflow: "hidden",
      border: dark ? "1px solid #334155" : "none",
    },
    msgBubbleMe: {
      background: "#2D6A4F", color: "white",
      padding: "10px 14px", borderRadius: "18px 18px 4px 18px",
      maxWidth: "70%", wordBreak: "break-word", fontSize: "14px",
      lineHeight: 1.5, alignSelf: "flex-end",
    },
    msgBubbleThem: {
      background: dark ? "#334155" : "#F3F4F6",
      color: dark ? "#F1F5F9" : "#1A1A2E",
      padding: "10px 14px", borderRadius: "18px 18px 18px 4px",
      maxWidth: "70%", wordBreak: "break-word", fontSize: "14px",
      lineHeight: 1.5, alignSelf: "flex-start",
    },
  };

  return (
    <div style={S.container}>

      {/* ── Sidebar ── */}
      <div style={S.sidebar}>
        <div style={{ marginBottom: "16px" }}>
          <h3 style={{ fontSize: "18px", color: dark ? "#F1F5F9" : "#1A1A2E", margin: 0 }}>💬 Messages</h3>
          <p style={{ fontSize: "12px", color: dark ? "#94A3B8" : "#6B7280", marginTop: "4px" }}>
            {contacts.length} conversation{contacts.length !== 1 ? "s" : ""}
          </p>
        </div>

        <div style={{ flex: 1, overflowY: "auto", display: "flex", flexDirection: "column", gap: "6px" }}>
          {contacts.length === 0 ? (
            <div style={{ textAlign: "center", padding: "30px 10px", color: dark ? "#94A3B8" : "#9CA3AF" }}>
              <div style={{ fontSize: "32px", marginBottom: "8px" }}>📭</div>
              <p style={{ fontSize: "13px" }}>No conversations yet</p>
              <p style={{ fontSize: "12px", marginTop: "4px" }}>
                Start by accepting or requesting food — then chat appears here
              </p>
            </div>
          ) : (
            contacts.map((c) => (
              <div
                key={c.user._id}
                onClick={() => setSelected(c.user)}
                style={{
                  padding: "10px 12px", borderRadius: "10px", cursor: "pointer",
                  background: selected?._id === c.user._id
                    ? dark ? "#2D6A4F" : "#D8F3DC"
                    : dark ? "#334155"  : "#F9FAFB",
                  border: selected?._id === c.user._id
                    ? `2px solid ${dark ? "#52B788" : "#2D6A4F"}`
                    : "2px solid transparent",
                  transition: "all 0.15s",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  {/* Avatar */}
                  <div style={{ position: "relative" }}>
                    <div style={{
                      width: "38px", height: "38px", borderRadius: "50%",
                      background: c.user.role === "NGO" ? "#E76F51" : "#2D6A4F",
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: "white", fontWeight: 700, fontSize: "15px", flexShrink: 0,
                    }}>
                      {c.user.name[0].toUpperCase()}
                    </div>
                    {/* Online dot */}
                    <div style={{
                      position: "absolute", bottom: 0, right: 0,
                      width: "10px", height: "10px", borderRadius: "50%",
                      background: isOnline(c.user._id) ? "#22C55E" : "#9CA3AF",
                      border: `2px solid ${dark ? "#1E293B" : "white"}`,
                    }} />
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                      <span style={{ fontWeight: 700, fontSize: "13px", color: dark ? "#F1F5F9" : "#1A1A2E" }}>
                        {c.user.name}
                      </span>
                      {c.unread > 0 && (
                        <span style={{
                          background: "#E76F51", color: "white",
                          borderRadius: "10px", fontSize: "10px",
                          fontWeight: 700, padding: "1px 6px",
                        }}>{c.unread}</span>
                      )}
                    </div>
                    <div style={{
                      fontSize: "11px", color: dark ? "#94A3B8" : "#9CA3AF",
                      whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                    }}>
                      {c.lastMessage}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* ── Chat Area ── */}
      <div style={S.chatArea}>
        {!selected ? (
          // Empty state
          <div style={{
            flex: 1, display: "flex", flexDirection: "column",
            alignItems: "center", justifyContent: "center",
            color: dark ? "#94A3B8" : "#9CA3AF",
          }}>
            <div style={{ fontSize: "64px", marginBottom: "16px" }}>💬</div>
            <h3 style={{ color: dark ? "#F1F5F9" : "#1A1A2E", marginBottom: "8px" }}>
              Select a conversation
            </h3>
            <p style={{ fontSize: "14px", textAlign: "center", maxWidth: "280px" }}>
              Your chat contacts appear after you interact (request or donate food) with another user.
            </p>
          </div>
        ) : (
          <>
            {/* Chat header */}
            <div style={{
              padding: "16px 20px", borderBottom: `1px solid ${dark ? "#334155" : "#F3F4F6"}`,
              display: "flex", alignItems: "center", gap: "12px",
              background: dark ? "#1E293B" : "white",
            }}>
              <div style={{ position: "relative" }}>
                <div style={{
                  width: "44px", height: "44px", borderRadius: "50%",
                  background: selected.role === "NGO" ? "#E76F51" : "#2D6A4F",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: "white", fontWeight: 800, fontSize: "18px",
                }}>
                  {selected.name[0].toUpperCase()}
                </div>
                <div style={{
                  position: "absolute", bottom: 0, right: 0,
                  width: "12px", height: "12px", borderRadius: "50%",
                  background: isOnline(selected._id) ? "#22C55E" : "#9CA3AF",
                  border: `2px solid ${dark ? "#1E293B" : "white"}`,
                }} />
              </div>
              <div>
                <div style={{ fontWeight: 700, fontSize: "15px", color: dark ? "#F1F5F9" : "#1A1A2E" }}>
                  {selected.name}
                </div>
                <div style={{ fontSize: "12px", color: isOnline(selected._id) ? "#22C55E" : dark ? "#94A3B8" : "#9CA3AF" }}>
                  {isOnline(selected._id) ? "🟢 Online" : "⚫ Offline"}
                </div>
              </div>
              <span style={{
                marginLeft: "auto", fontSize: "11px", fontWeight: 700,
                padding: "3px 10px", borderRadius: "20px",
                background: selected.role === "NGO" ? "#FCE8E3" : "#D8F3DC",
                color:      selected.role === "NGO" ? "#C45E3E" : "#1B4332",
              }}>{selected.role}</span>
            </div>

            {/* Messages */}
            <div style={{
              flex: 1, overflowY: "auto", padding: "20px",
              display: "flex", flexDirection: "column", gap: "8px",
              background: dark ? "#0F172A" : "#F9FAFB",
            }}>
              {loading ? (
                <div style={{ textAlign: "center", padding: "40px", color: dark ? "#94A3B8" : "#9CA3AF" }}>
                  Loading messages...
                </div>
              ) : messages.length === 0 ? (
                <div style={{ textAlign: "center", padding: "40px", color: dark ? "#94A3B8" : "#9CA3AF" }}>
                  <div style={{ fontSize: "36px", marginBottom: "8px" }}>👋</div>
                  <p style={{ fontSize: "13px" }}>Say hello to {selected.name}!</p>
                </div>
              ) : (
                messages.map((msg) => {
                  const isMe = String(msg.senderId._id || msg.senderId) === user.id;
                  return (
                    <div key={msg._id} style={{ display: "flex", flexDirection: "column", alignItems: isMe ? "flex-end" : "flex-start" }}>
                      <div style={isMe ? S.msgBubbleMe : S.msgBubbleThem}>
                        {msg.message}
                      </div>
                      <span style={{ fontSize: "10px", color: dark ? "#64748B" : "#9CA3AF", marginTop: "2px", padding: "0 4px" }}>
                        {formatTime(msg.createdAt)}
                        {isMe && (msg.read ? " ✓✓" : " ✓")}
                      </span>
                    </div>
                  );
                })
              )}

              {/* Typing indicator */}
              {typing && (
                <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                  <div style={{ ...S.msgBubbleThem, padding: "10px 16px" }}>
                    <span style={{ display: "flex", gap: "3px", alignItems: "center" }}>
                      {[0, 1, 2].map((i) => (
                        <span key={i} style={{
                          width: "6px", height: "6px", borderRadius: "50%",
                          background: dark ? "#94A3B8" : "#9CA3AF",
                          animation: `bounce 1s infinite ${i * 0.2}s`,
                        }} />
                      ))}
                    </span>
                  </div>
                </div>
              )}
              <div ref={bottomRef} />
            </div>

            {/* Input area */}
            <div style={{
              padding: "14px 16px", borderTop: `1px solid ${dark ? "#334155" : "#F3F4F6"}`,
              background: dark ? "#1E293B" : "white",
              display: "flex", gap: "10px", alignItems: "flex-end",
            }}>
              <textarea
                rows={1}
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                placeholder={`Message ${selected.name}...`}
                style={{
                  flex: 1, resize: "none", padding: "10px 14px",
                  borderRadius: "12px", border: `2px solid ${dark ? "#334155" : "#E5E7EB"}`,
                  background: dark ? "#0F172A" : "#F9FAFB",
                  color: dark ? "#F1F5F9" : "#1A1A2E",
                  fontSize: "14px", fontFamily: "'Nunito', sans-serif",
                  outline: "none", maxHeight: "100px",
                  transition: "border-color 0.2s",
                }}
                onFocus={e => e.target.style.borderColor = "#52B788"}
                onBlur={e  => e.target.style.borderColor = dark ? "#334155" : "#E5E7EB"}
              />
              <button
                onClick={sendMessage}
                disabled={!input.trim() || sending}
                style={{
                  width: "44px", height: "44px", borderRadius: "12px",
                  border: "none", background: input.trim() ? "#2D6A4F" : (dark ? "#334155" : "#E5E7EB"),
                  color: input.trim() ? "white" : (dark ? "#64748B" : "#9CA3AF"),
                  fontSize: "18px", cursor: input.trim() ? "pointer" : "not-allowed",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  transition: "all 0.2s", flexShrink: 0,
                }}
              >
                ➤
              </button>
            </div>
          </>
        )}
      </div>

      <style>{`
        @keyframes bounce {
          0%, 60%, 100% { transform: translateY(0); }
          30% { transform: translateY(-4px); }
        }
      `}</style>
    </div>
  );
};

export default ChatBox;
