import { useState } from "react";
import { AtSign, Search, FlaskConical } from "lucide-react";
import { analyzeEmail } from "../utils/emailAnalyzer";
import { saveToHistory } from "../utils/history";
import ResultCard from "./ResultCard";

const SAMPLE_EMAILS = [
  { label: "Safe Email", value: "support@google.com" },
  { label: "Fake Bank Domain", value: "alert@sbi-kyc.xyz" },
  { label: "Spoofed Admin", value: "security.alert@gmail.com" },
];

export default function EmailChecker({ onNewScan }) {
  const [email, setEmail] = useState("");
  const [result, setResult] = useState(null);

  const runCheck = (value) => {
    if (!value.trim()) return;
    const res = analyzeEmail(value, "");
    setResult(res);
    saveToHistory("Email ID", value, res);
    onNewScan?.();
  };

  return (
    <div className="panel-card">
      <div className="page-heading">
        <h2>Email ID Checker</h2>
        <p>Check if a sender email address looks spoofed or risky.</p>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); runCheck(email); }} className="form-stack">
        <div className="input-group">
          <label htmlFor="check-email">Sender Email Address</label>
          <div className="input-with-icon">
            <AtSign size={18} />
            <input
              id="check-email"
              type="text"
              placeholder="e.g. alert@sbi-kyc.xyz"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>
        <button type="submit" className="primary-btn">
          <Search size={18} /> Check Email ID
        </button>
      </form>

      <div className="sample-box">
        <span className="sample-label"><FlaskConical size={14} /> Try Example Data:</span>
        <div className="sample-chips">
          {SAMPLE_EMAILS.map((s) => (
            <button key={s.label} className="sample-btn" onClick={() => { setEmail(s.value); runCheck(s.value); }}>
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {result && <ResultCard result={result} />}
    </div>
  );
}