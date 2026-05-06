"use client";

import { useState, useRef, useEffect, FormEvent } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export default function ChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function sendMessage(e: FormEvent) {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;

    const userMsg: Message = { role: "user", content: trimmed };
    const next = [...messages, userMsg];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next }),
      });
      const data = await res.json();
      if (data.reply) {
        setMessages([...next, { role: "assistant", content: data.reply }]);
      }
    } catch {
      setMessages([
        ...next,
        { role: "assistant", content: "Something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.page}>
      {/* Header */}
      <div style={styles.header}>
        <span style={styles.headerDot} />
        <span style={styles.headerTitle}>AI Assistant</span>
        <span style={styles.headerSub}>Powered by LLaMA 3 · Groq</span>
      </div>

      {/* Message area */}
      <div style={styles.messages}>
        {messages.length === 0 && (
          <div style={styles.empty}>
            <div style={styles.emptyIcon}>💬</div>
            <p style={styles.emptyText}>Start a conversation</p>
            <p style={styles.emptyHint}>Ask me anything — I'm here to help.</p>
          </div>
        )}

        {messages.map((msg, i) => (
          <div
            key={i}
            style={{
              ...styles.row,
              justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
            }}
          >
            {msg.role === "assistant" && <div style={styles.avatar}>🤖</div>}
            <div
              style={{
                ...styles.bubble,
                ...(msg.role === "user" ? styles.userBubble : styles.aiBubble),
              }}
            >
              {msg.content}
            </div>
            {msg.role === "user" && <div style={styles.avatar}>🧑</div>}
          </div>
        ))}

        {loading && (
          <div style={{ ...styles.row, justifyContent: "flex-start" }}>
            <div style={styles.avatar}>🤖</div>
            <div style={{ ...styles.bubble, ...styles.aiBubble, ...styles.typing }}>
              <span style={styles.dot} />
              <span style={styles.dot} />
              <span style={styles.dot} />
            </div>
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input area */}
      <form onSubmit={sendMessage} style={styles.form}>
        <input
          style={styles.input}
          type="text"
          placeholder="Type a message…"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          disabled={loading}
          autoFocus
        />
        <button
          type="submit"
          style={{
            ...styles.button,
            opacity: !input.trim() || loading ? 0.4 : 1,
            cursor: !input.trim() || loading ? "not-allowed" : "pointer",
          }}
          disabled={!input.trim() || loading}
        >
          Send
        </button>
      </form>

      <style>{`
        @keyframes blink {
          0%, 80%, 100% { opacity: 0.2; transform: scale(0.8); }
          40% { opacity: 1; transform: scale(1); }
        }
      `}</style>
    </div>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    display: "flex",
    flexDirection: "column",
    height: "100vh",
    background: "#0f0f0f",
    color: "#e5e5e5",
  },
  header: {
    display: "flex",
    alignItems: "center",
    gap: "10px",
    padding: "16px 24px",
    borderBottom: "1px solid #1e1e1e",
    background: "#141414",
    flexShrink: 0,
  },
  headerDot: {
    width: 10,
    height: 10,
    borderRadius: "50%",
    background: "#22c55e",
    boxShadow: "0 0 6px #22c55e",
    display: "inline-block",
  },
  headerTitle: {
    fontWeight: 700,
    fontSize: 18,
    letterSpacing: "-0.3px",
  },
  headerSub: {
    fontSize: 12,
    color: "#666",
    marginLeft: "auto",
  },
  messages: {
    flex: 1,
    overflowY: "auto",
    padding: "24px 16px",
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  empty: {
    margin: "auto",
    textAlign: "center",
    color: "#444",
  },
  emptyIcon: {
    fontSize: 48,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: 600,
    color: "#555",
    marginBottom: 6,
  },
  emptyHint: {
    fontSize: 14,
    color: "#3a3a3a",
  },
  row: {
    display: "flex",
    alignItems: "flex-end",
    gap: "8px",
  },
  avatar: {
    fontSize: 22,
    flexShrink: 0,
    lineHeight: 1,
  },
  bubble: {
    maxWidth: "70%",
    padding: "12px 16px",
    borderRadius: "18px",
    fontSize: 15,
    lineHeight: 1.55,
    whiteSpace: "pre-wrap",
    wordBreak: "break-word",
  },
  userBubble: {
    background: "#2563eb",
    color: "#fff",
    borderBottomRightRadius: 4,
  },
  aiBubble: {
    background: "#1e1e1e",
    color: "#e5e5e5",
    border: "1px solid #2a2a2a",
    borderBottomLeftRadius: 4,
  },
  typing: {
    display: "flex",
    alignItems: "center",
    gap: "5px",
    padding: "14px 18px",
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: "50%",
    background: "#888",
    display: "inline-block",
    animation: "blink 1.4s infinite both",
    animationDelay: "0s",
  },
  form: {
    display: "flex",
    gap: "10px",
    padding: "14px 16px",
    borderTop: "1px solid #1e1e1e",
    background: "#141414",
    flexShrink: 0,
  },
  input: {
    flex: 1,
    padding: "12px 16px",
    borderRadius: "12px",
    border: "1px solid #2a2a2a",
    background: "#1a1a1a",
    color: "#e5e5e5",
    fontSize: 15,
    outline: "none",
  },
  button: {
    padding: "12px 22px",
    borderRadius: "12px",
    border: "none",
    background: "#2563eb",
    color: "#fff",
    fontWeight: 600,
    fontSize: 15,
    transition: "opacity 0.2s",
  },
};
