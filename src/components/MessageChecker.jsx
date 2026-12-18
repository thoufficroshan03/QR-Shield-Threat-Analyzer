import { useState } from "react";
import { MessageSquareWarning, Search } from "lucide-react";
import { analyzeEmail } from "../utils/emailAnalyzer";
import { saveToHistory } from "../utils/history";
import ResultCard from "./ResultCard";

export default function MessageChecker({ onNewScan }) {
  const [message, setMessage] = useState("");
  const [result, setResult] = useState(null);

  const handleCheck = (e) => {
    e.preventDefault();
    if (!message.trim()) return;
    const res = analyzeEmail("", message);
    setResult(res);
    saveToHistory("Message", message, res);
    onNewScan?.();
  };

  return (
    <div className="panel-card">
      <div className="page-heading">
        <h2>Message Analyzer</h2>
        <p>Paste any SMS, WhatsApp text, or email body to detect phishing links and urgency traps.</p>
      </div>

      <form onSubmit={handleCheck} className="form-stack">
        <div className="input-group">
          <label htmlFor="check-msg">Message Content</label>
          <textarea
            id="check-msg"
            rows={6}
            placeholder="e.g. Urgent! Your account will be blocked. Verify KYC at http://bit.ly/..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
          />
        </div>
        <button type="submit" className="primary-btn">
          <Search size={18} /> Analyze Message
        </button>
      </form>

      {!result && (
        <div className="hint-row">
          <MessageSquareWarning size={16} />
          <span>Automatically scans embedded URLs inside the message.</span>
        </div>
      )}

      {result && <ResultCard result={result} />}
    </div>
  );
}