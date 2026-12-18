import { useState, useRef, useEffect } from "react";
import { Bot, X, Send, Sparkles, Database, Maximize2, Minimize2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { generateRAGResponse } from "../utils/ragEngine";

const SUGGESTED_PROMPTS = [
  "How to use this website?",
  "Is my latest scan safe?",
  "How to report fraud in India?",
];

export default function RAGChatbot({ history }) {
  const [open, setOpen] = useState(false);
  const [showGreeting, setShowGreeting] = useState(true);
  const [maximized, setMaximized] = useState(false);
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState([
    {
      role: "bot",
      text: "Hey! I'm Shield AI — your local RAG assistant. Ask me \"How to use this website?\", paste a link/email to check, or ask about QR scams.",
      sources: ["Local Security KB"],
    },
  ]);
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open, maximized]);

  const sendMessage = (text) => {
    const query = (text ?? input).trim();
    if (!query) return;

    const userMsg = { role: "user", text: query };
    const rag = generateRAGResponse(query, history);
    const botMsg = { role: "bot", text: rag.text, sources: rag.sources };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput("");
  };

  const handleToggle = () => {
    setOpen((o) => !o);
    setShowGreeting(false);
  };

  return (
    <>
      {/* "Your AI Assistant" Floating Tooltip Bubble */}
      <AnimatePresence>
        {!open && showGreeting && (
          <motion.div
            className="chat-greeting-bubble"
            initial={{ opacity: 0, x: 14, scale: 0.92 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, x: 10, scale: 0.92 }}
            transition={{ delay: 0.4, type: "spring", stiffness: 260, damping: 22 }}
          >
            <span
              className="chat-greeting-text"
              onClick={() => {
                setOpen(true);
                setShowGreeting(false);
              }}
            >
              👋 Your AI Assistant
            </span>
            <button
              type="button"
              className="chat-greeting-close"
              onClick={() => setShowGreeting(false)}
              aria-label="Dismiss greeting"
            >
              <X size={13} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Toggle Button */}
      <motion.button
        className="chat-fab"
        whileHover={{ scale: 1.08 }}
        whileTap={{ scale: 0.94 }}
        onClick={handleToggle}
        aria-label="Open Shield AI Chatbot"
      >
        {open ? <X size={22} /> : <Bot size={24} />}
      </motion.button>

      {/* Chat Window */}
      <AnimatePresence>
        {open && (
          <motion.div
            className={`chat-window ${maximized ? "maximized" : ""}`}
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            transition={{ type: "spring", stiffness: 260, damping: 24 }}
          >
            <div className="chat-header">
              <div className="chat-title">
                <Sparkles size={18} className="chat-spark" />
                <div>
                  <h4>Shield AI Assistant</h4>
                  <span>Local RAG • History-Aware</span>
                </div>
              </div>
              <div className="chat-header-actions">
                <button
                  type="button"
                  className="chat-icon-btn"
                  onClick={() => setMaximized((m) => !m)}
                  title={maximized ? "Minimize" : "Maximize"}
                  aria-label={maximized ? "Minimize chat" : "Maximize chat"}
                >
                  {maximized ? <Minimize2 size={16} /> : <Maximize2 size={16} />}
                </button>
                <button
                  type="button"
                  className="chat-icon-btn"
                  onClick={() => setOpen(false)}
                  title="Close"
                  aria-label="Close chat"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="chat-body">
              {messages.map((m, idx) => (
                <div key={idx} className={`chat-bubble ${m.role}`}>
                  <p style={{ whiteSpace: "pre-line", margin: 0 }}>
                    {m.text.replace(/\*\*/g, "")}
                  </p>
                  {m.sources && m.sources.length > 0 && (
                    <div className="chat-sources">
                      <Database size={11} />
                      <span>Sources: {m.sources.join(" • ")}</span>
                    </div>
                  )}
                </div>
              ))}
              <div ref={endRef} />
            </div>

            <div className="chat-chips">
              {SUGGESTED_PROMPTS.map((p, i) => (
                <button key={i} type="button" onClick={() => sendMessage(p)}>
                  {p}
                </button>
              ))}
            </div>

            <form
              className="chat-input-row"
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
            >
              <input
                type="text"
                placeholder="Ask about scams or how to use..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
              />
              <button type="submit" aria-label="Send message">
                <Send size={16} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}