const KEY = "qr_shield_history_v1";

export function getHistory() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || [];
  } catch {
    return [];
  }
}

export function saveToHistory(type, input, result, imageUrl = null) {
  const now = new Date();
  const isoDate = now.toISOString().split("T")[0]; // YYYY-MM-DD for date filtering
  const item = {
    id: Date.now(),
    shortId: `QR-${String(Date.now()).slice(-6)}`,
    type, // "QR" | "Email ID" | "Message"
    input: (input || "").slice(0, 300),
    score: result.score,
    level: result.level,
    reasons: result.reasons || [],
    raw: result.raw || input,
    imageUrl: imageUrl || null,
    timestamp: now.getTime(),
    isoDate,
    dateLabel: now.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    timeLabel: now.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    }),
    time: now.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    }),
  };

  const updated = [item, ...getHistory()].slice(0, 50);
  try {
    localStorage.setItem(KEY, JSON.stringify(updated));
  } catch {
    item.imageUrl = null;
    const fallback = [item, ...getHistory()].slice(0, 50);
    localStorage.setItem(KEY, JSON.stringify(fallback));
  }
  return updated;
}

export function clearHistory() {
  localStorage.removeItem(KEY);
}