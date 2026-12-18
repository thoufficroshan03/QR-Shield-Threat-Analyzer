import { useState } from "react";
import { Link2, Search, ShieldCheck, AlertTriangle, ShieldAlert, ExternalLink, FlaskConical } from "lucide-react";
import { saveToHistory } from "../utils/history";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:5000";

const SAMPLE_LINKS = [
  { label: "Safe Website", url: "https://www.google.com" },
  { label: "Shortened Link", url: "http://bit.ly/urgent-bank-kyc-update" },
  { label: "Risky .xyz Domain", url: "http://offer-cashback.xyz/claim-now" },
];

export default function LinkChecker({ onNewScan }) {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");

  const inspectLink = async (inputUrl) => {
    const target = (inputUrl ?? url).trim();
    if (!target) {
      setError("Please enter or paste a link to inspect.");
      return;
    }

    setError("");
    setResult(null);
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/api/check-link`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: target }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to inspect the link.");
      }

      setResult(data);
      saveToHistory("Link", data.finalUrl || data.raw, {
        score: data.score,
        level: data.level,
        reasons: data.reasons,
        raw: data.finalUrl || data.raw,
      });
      onNewScan?.();
    } catch (err) {
      setError(
        err.message === "Failed to fetch"
          ? "Cannot reach the inspection server. Make sure `python app.py` is running on port 5000."
          : err.message
      );
    } finally {
      setLoading(false);
    }
  };

  const getBadgeIcon = (level) => {
    if (level === "High Risk") return <ShieldAlert size={24} color="#dc2626" />;
    if (level === "Suspicious") return <AlertTriangle size={24} color="#d97706" />;
    return <ShieldCheck size={24} color="#16a34a" />;
  };

  const getCardStyle = (level) => {
    if (level === "High Risk") return { background: "#fef2f2", borderColor: "#ef4444" };
    if (level === "Suspicious") return { background: "#fffbeb", borderColor: "#f59e0b" };
    return { background: "#f0fdf4", borderColor: "#22c55e" };
  };

  return (
    <div className="panel-card">
      <div className="page-heading">
        <h2>Suspicious Link Checker</h2>
        <p>
          Paste any URL below. Our backend safely inspects where it redirects, reads its page title, and tells you whether it is safe to click.
        </p>
      </div>

      <form
        className="form-stack"
        onSubmit={(e) => {
          e.preventDefault();
          inspectLink();
        }}
      >
        <div className="input-group">
          <label htmlFor="link-input">Website URL / Shortened Link</label>
          <div className="input-with-icon">
            <Link2 size={18} />
            <input
              id="link-input"
              type="text"
              placeholder="e.g., https://example.com or http://bit.ly/..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>
        </div>

        <button type="submit" className="primary-btn" disabled={loading}>
          <Search size={18} />
          {loading ? "Inspecting Link Safely..." : "Inspect Link"}
        </button>
      </form>

      {/* One-Click Example Trials */}
      <div className="sample-box">
        <span className="sample-label">
          <FlaskConical size={14} /> Try Example Links:
        </span>
        <div className="sample-chips">
          {SAMPLE_LINKS.map((s) => (
            <button
              key={s.label}
              type="button"
              className="sample-btn"
              onClick={() => {
                setUrl(s.url);
                inspectLink(s.url);
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {error && <p className="error-text">{error}</p>}

      {result && (
        <div className="result-card" style={getCardStyle(result.level)}>
          <div className="result-title">
            {getBadgeIcon(result.level)}
            <div>
              <h3>{result.level}</h3>
              <p className="score-text">Threat Score: {result.score}/100</p>
            </div>
          </div>

          <p style={{ margin: "12px 0 8px", fontWeight: 700, fontSize: "0.92rem" }}>
            Verdict: {result.advice}
          </p>

          <div
            style={{
              background: "rgba(255,255,255,0.7)",
              border: "1px solid var(--border)",
              borderRadius: "10px",
              padding: "10px 12px",
              marginBottom: "12px",
              fontSize: "0.84rem",
              display: "flex",
              flexDirection: "column",
              gap: "6px",
            }}
          >
            <div>
              <strong>Page Title:</strong> {result.title}
            </div>
            <div>
              <strong>Description:</strong> {result.description}
            </div>
            <div style={{ wordBreak: "break-all" }}>
              <strong>Final Destination:</strong> {result.finalUrl}
            </div>
            <div>
              <strong>Status:</strong>{" "}
              {result.reachable ? `Reachable (HTTP ${result.statusCode})` : "Unreachable / Offline"}
            </div>
          </div>

          <div className="reasons-box">
            <h4>Why this rating?</h4>
            <ul>
              {(result.reasons || []).map((r, i) => (
                <li key={i}>{r}</li>
              ))}
            </ul>
          </div>

          {result.level === "Safe" && result.reachable && (
            <div className="safe-preview">
              <span style={{ fontSize: "0.82rem" }}>Looks safe to visit.</span>
              <a
                href={result.finalUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="copy-btn"
                style={{ textDecoration: "none" }}
              >
                Open Link <ExternalLink size={14} />
              </a>
            </div>
          )}
        </div>
      )}
    </div>
  );
}