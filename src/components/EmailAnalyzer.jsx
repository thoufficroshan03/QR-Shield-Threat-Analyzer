import { useState } from "react";
import { MailCheck, Search } from "lucide-react";
import { analyzeEmail } from "../utils/emailAnalyzer";
import ResultCard from "./ResultCard";

export default function EmailAnalyzer() {
  const [sender, setSender] = useState("");
  const [content, setContent] = useState("");
  const [result, setResult] = useState(null);

  const handleAnalyze = (e) => {
    e.preventDefault();
    if (!sender.trim() && !content.trim()) return;
    setResult(analyzeEmail(sender, content));
  };

  return (
    <div className="panel">
      <form onSubmit={handleAnalyze} className="email-form">
        <div className="input-group">
          <label htmlFor="sender-email">Sender Email ID</label>
          <input
            id="sender-email"
            type="text"
            placeholder="e.g. security@sbi-alerts.xyz"
            value={sender}
            onChange={(e) => setSender(e.target.value)}
          />
        </div>

        <div className="input-group">
          <label htmlFor="email-content">Email Content / Message</label>
          <textarea
            id="email-content"
            rows={5}
            placeholder="Paste the suspicious email text or links here..."
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </div>

        <button type="submit" className="primary-btn">
          <Search size={18} /> Analyze Email Threat
        </button>
      </form>

      {!result && (
        <div className="hint-row">
          <MailCheck size={16} />
          <span>Checks spoofing domains, urgency words, and hidden links.</span>
        </div>
      )}

      {result && <ResultCard result={result} />}
    </div>
  );
}