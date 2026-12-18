import { useState, useEffect } from "react";
import {
  Shield,
  QrCode,
  Link2,
  AtSign,
  MessageSquareText,
  History,
} from "lucide-react";
import IntroPage from "./components/IntroPage";
import QRScanner from "./components/QRScanner";
import LinkChecker from "./components/LinkChecker";
import EmailChecker from "./components/EmailChecker";
import MessageAnalyzer from "./components/MessageChecker";
import HistoryPage from "./components/HistoryPage";
import Chatbot from "./components/RAGChatbot";
import { getHistory, clearHistory } from "./utils/history";
import "./App.css";

const NAV_ITEMS = [
  { id: "qr", label: "QR Scan", icon: QrCode },
  { id: "link", label: "Link Check", icon: Link2 },
  { id: "email", label: "Email ID", icon: AtSign },
  { id: "message", label: "Message", icon: MessageSquareText },
  { id: "history", label: "History", icon: History },
];

export default function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [activeTab, setActiveTab] = useState("qr");
  const [history, setHistory] = useState([]);

  useEffect(() => {
    setHistory(getHistory());
  }, []);

  const refreshHistory = () => {
    setHistory(getHistory());
  };

  const handleClearHistory = () => {
    clearHistory();
    setHistory([]);
  };

  const handleOpenTool = (tabId = "qr") => {
    setActiveTab(tabId);
    setShowIntro(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="app-shell">
      {showIntro ? (
        <IntroPage onStart={handleOpenTool} />
      ) : (
        <div className="app-layout">
          {/* Top Navigation Bar */}
          <header className="top-bar">
            <button
              type="button"
              className="brand-btn"
              onClick={() => setShowIntro(true)}
            >
              <span className="brand-icon">
                <Shield size={20} />
              </span>
              <span>QR Shield</span>
            </button>

            <nav className="desktop-nav" aria-label="Main navigation">
              {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                const isActive = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    className={`nav-btn ${isActive ? "active" : ""}`}
                    onClick={() => setActiveTab(id)}
                  >
                    {isActive && <span className="nav-pill" />}
                    <span className="nav-label">
                      <Icon size={16} />
                      {label}
                    </span>
                  </button>
                );
              })}
            </nav>
          </header>

          {/* Main Active Page */}
          <main className="page-container">
            {activeTab === "qr" && <QRScanner onNewScan={refreshHistory} />}
            {activeTab === "link" && <LinkChecker onNewScan={refreshHistory} />}
            {activeTab === "email" && <EmailChecker onNewScan={refreshHistory} />}
            {activeTab === "message" && (
              <MessageAnalyzer onNewScan={refreshHistory} />
            )}
            {activeTab === "history" && (
              <HistoryPage items={history} onClear={handleClearHistory} />
            )}
          </main>

          {/* Mobile Bottom Navigation */}
          <nav className="mobile-nav" aria-label="Mobile navigation">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                className={`mobile-nav-btn ${activeTab === id ? "active" : ""}`}
                onClick={() => setActiveTab(id)}
              >
                <Icon size={18} />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </div>
      )}

      {/* Floating Green RAG Chatbot */}
      <Chatbot />
    </div>
  );
}