import React, { useEffect, useRef, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import API from "../api/axios";
import { useAuth } from "../context/AuthContext";
import { getSocket, disconnectSocket } from "../socket";

const Chat = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();

  const [contacts, setContacts]       = useState([]);
  const [selected, setSelected]       = useState(null); // { _id, name, role }
  const [messages, setMessages]       = useState([]);
  const [draft, setDraft]             = useState("");
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingFrom, setTypingFrom]   = useState(null);
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [loadingHistory, setLoadingHistory]   = useState(false);
  const [error, setError]             = useState("");

  const socketRef      = useRef(null);
  const bottomRef       = useRef(null);
  const typingTimeoutRef = useRef(null);
  const selectedRef      = useRef(null); // mirrors `selected` for use inside socket callbacks

  useEffect(() => {
    selectedRef.current = selected;
  }, [selected]);

  // ── Load contact list ──────────────────────────────
  const loadContacts = useCallback(() => {
    setLoadingContacts(true);
    setError(""); // Clear previous errors
    API.get("/chat/contacts")
      .then((res) => {
        console.log("✅ Contacts loaded:", res.data);
        const contactsData = res.data.contacts || res.data || [];
        setContacts(Array.isArray(contactsData) ? contactsData : []);
      })
      .catch((err) => {
        console.error("❌ Failed to load conversations:", err.response?.data || err.message);
        setError(`Failed to load conversations: ${err.response?.data?.message || err.message}`);
      })
      .finally(() => setLoadingContacts(false));
  }, []);

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  // ── If arrived via ?userId=&name=&role= (e.g. "Message donor" button
  // elsewhere in the app), open that conversation even if it's not in the
  // contacts list yet ──
  useEffect(() => {
    const userId = searchParams.get("userId");
    const name   = searchParams.get("name");
    const role   = searchParams.get("role");
    if (userId && name) {
      setSelected({ _id: userId, name, role: role || "" });
    }
  }, [searchParams]);

  // ── Socket connection lifecycle ──────────────────────────────
  useEffect(() => {
    if (!user) return;

    const socket = getSocket();
    if (!socket) {
      setError("Not authenticated — please log in again.");
      return;
    }
    socketRef.current = socket;

    const handleConnectError = (err) => {
      setError(`Chat connection failed: ${err.message}`);
    };

    const handleReceiveMessage = (msg) => {
      if (!msg || !msg.senderId || !msg.receiverId) {
        console.warn("Invalid message structure:", msg);
        return;
      }
      
      const activeContactId = selectedRef.current?._id;
      const senderId = String(msg.senderId?._id || msg.senderId);
      const receiverId = String(msg.receiverId?._id || msg.receiverId);
      const currentUserId = String(user.id);
      
      // Determine the other person's ID
      const otherId = senderId === currentUserId ? receiverId : senderId;

      // Append to the open thread if it belongs to the currently open conversation
      if (activeContactId && String(activeContactId) === otherId) {
        setMessages((prev) => [...prev, msg]);
      }

      // Always refresh the contact list so last-message/unread counts update
      loadContacts();
    };

    const handleTyping = ({ senderId }) => {
      if (selectedRef.current && String(selectedRef.current._id) === String(senderId)) {
        setTypingFrom(senderId);
      }
    };

    const handleStopTyping = ({ senderId }) => {
      if (selectedRef.current && String(selectedRef.current._id) === String(senderId)) {
        setTypingFrom((curr) => (curr === senderId ? null : curr));
      }
    };

    const handleOnlineUsers = (ids) => setOnlineUsers(ids);

    const handleSocketError = ({ message }) => setError(message || "Chat error");

    socket.on("connect_error", handleConnectError);
    socket.on("receiveMessage", handleReceiveMessage);
    socket.on("userTyping", handleTyping);
    socket.on("userStopTyping", handleStopTyping);
    socket.on("onlineUsers", handleOnlineUsers);
    socket.on("error", handleSocketError);

    return () => {
      socket.off("connect_error", handleConnectError);
      socket.off("receiveMessage", handleReceiveMessage);
      socket.off("userTyping", handleTyping);
      socket.off("userStopTyping", handleStopTyping);
      socket.off("onlineUsers", handleOnlineUsers);
      socket.off("error", handleSocketError);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Disconnect the socket entirely when leaving the app / logging out
  useEffect(() => {
    return () => {
      if (!user) disconnectSocket();
    };
  }, [user]);

  // ── Load message history whenever a contact is selected ──────────────────────────────
  useEffect(() => {
    if (!selected) return;
    setLoadingHistory(true);
    setError("");
    API.get(`/chat/history/${selected._id}`)
      .then((res) => setMessages(res.data.messages))
      .catch(() => setError("Failed to load message history"))
      .finally(() => setLoadingHistory(false));
  }, [selected]);

  // Auto-scroll to newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // ── Send message ──────────────────────────────
  const sendMessage = () => {
    const text = draft.trim();
    if (!text || !selected) {
      setError("Please select a contact and type a message");
      return;
    }
    
    if (!socketRef.current || !socketRef.current.connected) {
      setError("Not connected to chat server. Please refresh.");
      console.warn("Socket not ready:", {
        exists: !!socketRef.current,
        connected: socketRef.current?.connected,
      });
      return;
    }

    try {
      socketRef.current.emit("sendMessage", {
        receiverId: selected._id,
        message: text,
      });

      // stop typing indicator immediately on send
      socketRef.current.emit("stopTyping", { receiverId: selected._id });
      clearTimeout(typingTimeoutRef.current);

      setDraft("");
      setError(""); // Clear any previous errors
    } catch (err) {
      console.error("Error sending message:", err);
      setError("Failed to send message");
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  // ── Typing indicator (debounced) ──────────────────────────────
  const handleDraftChange = (e) => {
    setDraft(e.target.value);
    if (!selected || !socketRef.current || !socketRef.current.connected) return;

    socketRef.current.emit("typing", { receiverId: selected._id });

    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      if (socketRef.current && socketRef.current.connected) {
        socketRef.current.emit("stopTyping", { receiverId: selected._id });
      }
    }, 1500);
  };

  const isOnline = (id) => onlineUsers.includes(String(id));

  const formatTime = (ts) =>
    new Date(ts).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  return (
    <div style={{
      maxWidth: "1100px", margin: "32px auto", padding: "0 20px",
      height: "calc(100vh - 128px)", display: "flex", flexDirection: "column",
    }}>
      <div style={{ marginBottom: "16px" }}>
        <h2 style={{ fontSize: "28px", color: "#1A1A2E", margin: 0 }}>💬 Messages</h2>
        <p style={{ color: "#6B7280", marginTop: "4px", fontSize: "14px" }}>
          Chat with donors and NGOs about food listings
        </p>
      </div>

      {error && (
        <div style={{
          background: "#FEE2E2", color: "#991B1B", padding: "10px 16px",
          borderRadius: "10px", marginBottom: "12px", fontSize: "13px",
        }}>❌ {error}</div>
      )}

      <div style={{
        display: "grid", gridTemplateColumns: "280px 1fr", gap: "20px",
        flex: 1, minHeight: 0,
      }}>

        {/* ── Contacts sidebar ── */}
        <div style={{
          background: "white", borderRadius: "16px",
          boxShadow: "0 4px 16px rgba(0,0,0,0.07)",
          overflowY: "auto", padding: "12px",
        }}>
          {loadingContacts ? (
            <p style={{ color: "#9CA3AF", fontSize: "13px", padding: "12px" }}>Loading...</p>
          ) : contacts.length === 0 ? (
            <div style={{ textAlign: "center", padding: "40px 12px", color: "#9CA3AF" }}>
              <div style={{ fontSize: "32px" }}>💬</div>
              <p style={{ fontSize: "13px", marginTop: "8px" }}>
                No conversations yet. Request or accept a food listing to start chatting.
              </p>
            </div>
          ) : (
            contacts.map((c) => {
              const active = selected?._id === c.user._id;
              return (
                <div
                  key={c.user._id}
                  onClick={() => setSelected(c.user)}
                  style={{
                    padding: "10px 12px", borderRadius: "10px", cursor: "pointer",
                    background: active ? "#D8F3DC" : "transparent",
                    marginBottom: "4px",
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                      <span style={{
                        width: "8px", height: "8px", borderRadius: "50%",
                        background: isOnline(c.user._id) ? "#22C55E" : "#D1D5DB",
                        display: "inline-block",
                      }} />
                      <span style={{ fontWeight: 700, fontSize: "13px", color: "#1A1A2E" }}>
                        {c.user.name}
                      </span>
                    </div>
                    {c.unread > 0 && (
                      <span style={{
                        background: "#E76F51", color: "white", fontSize: "10px",
                        fontWeight: 700, borderRadius: "10px", padding: "1px 6px",
                      }}>{c.unread}</span>
                    )}
                  </div>
                  <p style={{
                    fontSize: "12px", color: "#6B7280", margin: "4px 0 0",
                    whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                  }}>{c.lastMessage}</p>
                </div>
              );
            })
          )}
        </div>

        {/* ── Message thread ── */}
        <div style={{
          background: "white", borderRadius: "16px",
          boxShadow: "0 4px 16px rgba(0,0,0,0.07)",
          display: "flex", flexDirection: "column", minHeight: 0,
        }}>
          {!selected ? (
            <div style={{
              flex: 1, display: "flex", alignItems: "center", justifyContent: "center",
              color: "#9CA3AF", fontSize: "14px", flexDirection: "column", gap: "10px",
            }}>
              <div style={{ fontSize: "36px" }}>👈</div>
              Select a conversation to start chatting
            </div>
          ) : (
            <>
              {/* Thread header */}
              <div style={{
                padding: "14px 18px", borderBottom: "1px solid #F3F4F6",
                display: "flex", alignItems: "center", gap: "10px",
              }}>
                <span style={{
                  width: "9px", height: "9px", borderRadius: "50%",
                  background: isOnline(selected._id) ? "#22C55E" : "#D1D5DB",
                }} />
                <div>
                  <div style={{ fontWeight: 700, fontSize: "14px", color: "#1A1A2E" }}>
                    {selected.name}
                  </div>
                  <div style={{ fontSize: "11px", color: "#9CA3AF" }}>
                    {isOnline(selected._id) ? "Online" : "Offline"}
                    {selected.role ? ` · ${selected.role}` : ""}
                  </div>
                </div>
              </div>

              {/* Messages */}
              <div style={{ flex: 1, overflowY: "auto", padding: "16px 18px" }}>
                {loadingHistory ? (
                  <p style={{ color: "#9CA3AF", fontSize: "13px" }}>Loading messages...</p>
                ) : messages.length === 0 ? (
                  <p style={{ color: "#9CA3AF", fontSize: "13px", textAlign: "center", marginTop: "40px" }}>
                    No messages yet — say hello 👋
                  </p>
                ) : (
                  messages.map((m) => {
                    const mine = String(m.senderId?._id || m.senderId) === String(user.id);
                    return (
                      <div key={m._id} style={{
                        display: "flex", justifyContent: mine ? "flex-end" : "flex-start",
                        marginBottom: "10px",
                      }}>
                        <div style={{
                          maxWidth: "70%", padding: "9px 14px", borderRadius: "14px",
                          background: mine ? "#2D6A4F" : "#F3F4F6",
                          color: mine ? "white" : "#1A1A2E",
                          fontSize: "13px", lineHeight: 1.5,
                        }}>
                          <div>{m.message}</div>
                          <div style={{
                            fontSize: "10px", marginTop: "4px",
                            color: mine ? "rgba(255,255,255,0.7)" : "#9CA3AF",
                            textAlign: "right",
                          }}>{formatTime(m.createdAt)}</div>
                        </div>
                      </div>
                    );
                  })
                )}
                {typingFrom && (
                  <div style={{ fontSize: "12px", color: "#9CA3AF", fontStyle: "italic" }}>
                    {selected.name} is typing...
                  </div>
                )}
                <div ref={bottomRef} />
              </div>

              {/* Composer */}
              <div style={{
                padding: "12px 16px", borderTop: "1px solid #F3F4F6",
                display: "flex", gap: "10px", alignItems: "flex-end",
              }}>
                <textarea
                  value={draft}
                  onChange={handleDraftChange}
                  onKeyDown={handleKeyDown}
                  placeholder="Type a message..."
                  rows={1}
                  style={{
                    flex: 1, resize: "none", padding: "10px 14px",
                    border: "2px solid #E5E7EB", borderRadius: "10px",
                    fontSize: "13px", fontFamily: "'Nunito', sans-serif",
                    outline: "none", maxHeight: "100px",
                  }}
                />
                <button
                  onClick={sendMessage}
                  disabled={!draft.trim()}
                  style={{
                    background: draft.trim() ? "#2D6A4F" : "#D1D5DB",
                    color: "white", border: "none", borderRadius: "10px",
                    padding: "10px 18px", fontSize: "13px", fontWeight: 700,
                    cursor: draft.trim() ? "pointer" : "not-allowed",
                    fontFamily: "'Nunito', sans-serif",
                  }}
                >
                  Send
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default Chat;