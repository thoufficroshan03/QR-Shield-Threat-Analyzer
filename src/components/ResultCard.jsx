import { ShieldCheck, ShieldAlert, ShieldX, Copy, Check } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

export default function ResultCard({ result }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    if (!result.raw) return;
    await navigator.clipboard.writeText(result.raw);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const config = {
    Safe: {
      color: "#10b981",
      bg: "rgba(16, 185, 129, 0.12)",
      Icon: ShieldCheck,
    },
    Suspicious: {
      color: "#f59e0b",
      bg: "rgba(245, 158, 11, 0.12)",
      Icon: ShieldAlert,
    },
    "High Risk": {
      color: "#ef4444",
      bg: "rgba(239, 68, 68, 0.12)",
      Icon: ShieldX,
    },
  }[result.level];

  const Icon = config.Icon;

  return (
    <motion.div
      className="result-card"
      initial={{ opacity: 0, y: 18, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{ type: "spring", stiffness: 260, damping: 22 }}
      style={{
        background: config.bg,
        borderColor: `${config.color}55`,
      }}
    >
      <div className="result-header">
        <div className="result-title">
          <Icon size={34} color={config.color} />
          <div>
            <h3 style={{ color: config.color }}>{result.level}</h3>
            <p className="score-text">
              Threat Score: <strong>{result.score} / 100</strong>
            </p>
          </div>
        </div>
      </div>

      {/* Animated Progress / Threat Bar */}
      <div className="threat-bar-bg">
        <motion.div
          className="threat-bar-fill"
          initial={{ width: 0 }}
          animate={{ width: `${result.score}%` }}
          transition={{ duration: 0.7, ease: "easeOut" }}
          style={{ background: config.color }}
        />
      </div>

      {/* Why is this dangerous? (#3 Breakdown) */}
      <div className="reasons-box">
        <h4>Why this rating?</h4>
        <ul>
          {result.reasons.map((reason, idx) => (
            <li key={idx}>{reason}</li>
          ))}
        </ul>
      </div>

      {/* One-Click Safe Preview (#5) */}
      {result.raw && (
        <div className="safe-preview">
          <code>{result.raw}</code>
          <button className="copy-btn" onClick={handleCopy}>
            {copied ? <Check size={15} color="#10b981" /> : <Copy size={15} />}
            {copied ? "Copied" : "Copy Safely"}
          </button>
        </div>
      )}
    </motion.div>
  );
}