import { useState, useMemo } from "react";
import {
  Trash2,
  Clock,
  QrCode,
  AtSign,
  MessageSquareText,
  Download,
  SearchCheck,
  Filter,
  RotateCcw,
  Check,
  X,
} from "lucide-react";

export default function HistoryPage({ items, onClear }) {
  const [selectedItem, setSelectedItem] = useState(null);
  const [dlDoneId, setDlDoneId] = useState(null);
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [riskFilter, setRiskFilter] = useState("ALL");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [sortOrder, setSortOrder] = useState("newest");

  const getIcon = (type) => {
    if (type === "QR") return <QrCode size={15} />;
    if (type === "Email ID") return <AtSign size={15} />;
    return <MessageSquareText size={15} />;
    if (type === "Link") return <Link2 size={15} />;
  };

  const filteredItems = useMemo(() => {
    return [...items]
      .filter((item) => {
        if (typeFilter !== "ALL" && item.type !== typeFilter) return false;
        if (riskFilter !== "ALL" && item.level !== riskFilter) return false;
        const itemDate =
          item.isoDate ||
          (item.id ? new Date(item.id).toISOString().split("T")[0] : "");
        if (fromDate && itemDate && itemDate < fromDate) return false;
        if (toDate && itemDate && itemDate > toDate) return false;
        return true;
      })
      .sort((a, b) => {
        const ta = a.timestamp || a.id || 0;
        const tb = b.timestamp || b.id || 0;
        return sortOrder === "newest" ? tb - ta : ta - tb;
      });
  }, [items, typeFilter, riskFilter, fromDate, toDate, sortOrder]);

  const resetFilters = () => {
    setTypeFilter("ALL");
    setRiskFilter("ALL");
    setFromDate("");
    setToDate("");
    setSortOrder("newest");
  };

  const handleDownload = async (item) => {
    const fileId = item.shortId || item.id;
    try {
      if (item.imageUrl) {
        const res = await fetch(item.imageUrl);
        const blob = await res.blob();
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `qr-shield-${fileId}.png`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      } else {
        const report = [
          `QR Shield Scan Report`,
          `Scan ID: ${item.shortId || `QR-${String(item.id).slice(-6)}`}`,
          `Type: ${item.type}`,
          `Date: ${item.dateLabel || item.time}`,
          `Time: ${item.timeLabel || ""}`,
          `Verdict: ${item.level} (${item.score}/100)`,
          `Content: ${item.raw || item.input}`,
          `Findings:`,
          ...(item.reasons || []).map((r) => `- ${r}`),
        ].join("\n");
        const blob = new Blob([report], { type: "text/plain" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `qr-shield-report-${fileId}.txt`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
      setDlDoneId(item.id);
      setTimeout(() => setDlDoneId(null), 1500);
    } catch {
      setDlDoneId(null);
    }
  };

  const hasActiveFilter =
    typeFilter !== "ALL" ||
    riskFilter !== "ALL" ||
    fromDate !== "" ||
    toDate !== "" ||
    sortOrder !== "newest";

  return (
    <div className="panel-card history-full-page">
      <div className="history-top">
        <div className="page-heading" style={{ marginBottom: 0 }}>
          <h2>Scan History</h2>
          <p>
            Showing {filteredItems.length} of {items.length} scan
            {items.length !== 1 ? "s" : ""} saved locally.
          </p>
        </div>
        {items.length > 0 && (
          <button className="clear-btn" onClick={onClear}>
            <Trash2 size={15} /> Clear All
          </button>
        )}
      </div>

      {items.length > 0 && (
        <div className="history-filters">
          <div className="filter-header">
            <span>
              <Filter size={14} /> Filter & Sort
            </span>
            {hasActiveFilter && (
              <button
                type="button"
                className="filter-reset-btn"
                onClick={resetFilters}
              >
                <RotateCcw size={13} /> Reset
              </button>
            )}
          </div>

          <div className="filter-grid">
            <div className="filter-field">
              <label>Type</label>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter(e.target.value)}
              >
                <option value="ALL">All Types</option>
                <option value="QR">QR Code</option>
                <option value="Email ID">Email ID</option>
                <option value="Message">Message</option>
                <option value="Link">Link Check</option>
              </select>
            </div>

            <div className="filter-field">
              <label>Risk Level</label>
              <select
                value={riskFilter}
                onChange={(e) => setRiskFilter(e.target.value)}
              >
                <option value="ALL">All Levels</option>
                <option value="Safe">Safe</option>
                <option value="Suspicious">Suspicious</option>
                <option value="High Risk">High Risk</option>
              </select>
            </div>

            <div className="filter-field">
              <label>Sort by Time</label>
              <select
                value={sortOrder}
                onChange={(e) => setSortOrder(e.target.value)}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
              </select>
            </div>

            <div className="filter-field">
              <label>From Date</label>
              <input
                type="date"
                value={fromDate}
                onChange={(e) => setFromDate(e.target.value)}
              />
            </div>

            <div className="filter-field">
              <label>To Date</label>
              <input
                type="date"
                value={toDate}
                onChange={(e) => setToDate(e.target.value)}
              />
            </div>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div className="empty-state">
          <Clock size={36} />
          <p>No scans yet. Start by checking a QR code, email ID, or message.</p>
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="empty-state">
          <Filter size={32} />
          <p>No scans match your current filters.</p>
          <button
            type="button"
            className="secondary-btn"
            style={{ marginTop: 10 }}
            onClick={resetFilters}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="history-list">
          {filteredItems.map((item) => {
            const scanId = item.shortId || `QR-${String(item.id).slice(-6)}`;
            const dateText = item.dateLabel || (item.time || "").split(",")[0];
            const timeText =
              item.timeLabel || ((item.time || "").split(",")[1] || "").trim();
            const isDone = dlDoneId === item.id;

            return (
              <div key={item.id} className="history-item">
                <div className="history-item-head">
                  <div className="history-meta-left">
                    <span className="history-type">
                      {getIcon(item.type)} {item.type}
                    </span>
                    <span className="history-id-badge">ID: {scanId}</span>
                  </div>
                  <span
                    className={`level-pill level-${item.level
                      .toLowerCase()
                      .replace(/\s+/g, "-")}`}
                  >
                    {item.level} • {item.score}/100
                  </span>
                </div>

                <div className="history-body-row">
                  {item.imageUrl && (
                    <img
                      src={item.imageUrl}
                      alt="Uploaded QR"
                      className="history-qr-thumb"
                    />
                  )}
                  <div className="history-text-col">
                    <code className="history-input">{item.input}</code>
                    <div className="history-datetime-row">
                      <span>Date: {dateText}</span>
                      {timeText && <span>Time: {timeText}</span>}
                    </div>
                  </div>
                </div>

                <div className="history-actions">
                  <button
                    type="button"
                    className="history-action-btn primary"
                    onClick={() => setSelectedItem(item)}
                  >
                    <SearchCheck size={14} /> View Details
                  </button>
                  <button
                    type="button"
                    className={`history-action-btn ${isDone ? "dl-done" : ""}`}
                    onClick={() => handleDownload(item)}
                  >
                    {isDone ? <Check size={14} /> : <Download size={14} />}
                    {isDone
                      ? "Downloaded!"
                      : item.imageUrl
                      ? "Download QR"
                      : "Download Report"}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Instant Popup Modal for View Details (Zero Grid Reflow / Zero Hang) */}
      {selectedItem && (
        <div
          className="history-modal-backdrop"
          onClick={() => setSelectedItem(null)}
        >
          <div
            className="history-modal-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="history-modal-head">
              <div>
                <span className="history-type">
                  {getIcon(selectedItem.type)} {selectedItem.type} Details
                </span>
                <div className="history-modal-sub">
                  ID: {selectedItem.shortId || `QR-${String(selectedItem.id).slice(-6)}`} •{" "}
                  {selectedItem.dateLabel || selectedItem.time}
                  {selectedItem.timeLabel ? ` • ${selectedItem.timeLabel}` : ""}
                </div>
              </div>
              <button
                type="button"
                className="history-modal-close"
                onClick={() => setSelectedItem(null)}
                aria-label="Close details"
              >
                <X size={18} />
              </button>
            </div>

            {selectedItem.imageUrl && (
              <div className="history-modal-img-wrap">
                <img src={selectedItem.imageUrl} alt="Scanned QR" />
              </div>
            )}

            <div className="history-modal-verdict">
              <span
                className={`level-pill level-${selectedItem.level
                  .toLowerCase()
                  .replace(/\s+/g, "-")}`}
              >
                {selectedItem.level} • {selectedItem.score}/100
              </span>
            </div>

            <div className="history-modal-content">
              <strong>Scanned Content</strong>
              <code className="history-input">{selectedItem.raw || selectedItem.input}</code>
            </div>

            <div className="history-modal-reasons">
              <strong>Security Findings</strong>
              <ul>
                {(selectedItem.reasons && selectedItem.reasons.length > 0
                  ? selectedItem.reasons
                  : ["No detailed findings recorded for this scan."]
                ).map((r, i) => (
                  <li key={i}>{r}</li>
                ))}
              </ul>
            </div>

            <div className="history-modal-footer">
              <button
                type="button"
                className={`history-action-btn ${dlDoneId === selectedItem.id ? "dl-done" : ""}`}
                onClick={() => handleDownload(selectedItem)}
              >
                {dlDoneId === selectedItem.id ? <Check size={14} /> : <Download size={14} />}
                {dlDoneId === selectedItem.id
                  ? "Downloaded!"
                  : selectedItem.imageUrl
                  ? "Download QR"
                  : "Download Report"}
              </button>
              <button
                type="button"
                className="history-action-btn primary"
                onClick={() => setSelectedItem(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}