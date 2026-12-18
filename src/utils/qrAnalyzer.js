export function analyzeQR(data) {
  let score = 0;
  const reasons = [];
  const raw = (data || "").trim();

  if (!raw) {
    return {
      raw: "",
      score: 0,
      level: "Safe",
      reasons: ["No data found in QR code."],
    };
  }

  // Check if it's a UPI payment QR
  if (raw.toLowerCase().startsWith("upi://pay")) {
    try {
      const url = new URL(raw);
      const pa = url.searchParams.get("pa") || "Unknown ID";
      const pn = url.searchParams.get("pn") || "Unknown Name";
      const am = url.searchParams.get("am");

      if (am) {
        score += 35;
        reasons.push(`Fixed amount requested: ₹${am}. Verify payee before entering PIN.`);
      } else {
        reasons.push(`UPI Payment to: ${pn} (${pa}). No fixed amount set.`);
      }

      if (/refund|cashback|prize|win|claim|reward/i.test(pn + pa)) {
        score += 45;
        reasons.push("Suspicious payee name detected (refund/prize/claim keyword).");
      }
    } catch {
      score += 30;
      reasons.push("Malformed UPI payment link detected.");
    }
  } else if (/^https?:\/\//i.test(raw)) {
    // Standard URL Analysis
    if (raw.toLowerCase().startsWith("http://")) {
      score += 25;
      reasons.push("Unencrypted HTTP connection (not HTTPS).");
    }

    if (/https?:\/\/\d{1,3}(\.\d{1,3}){3}/.test(raw)) {
      score += 40;
      reasons.push("Uses a raw IP address instead of a trusted domain name.");
    }

    const shorteners = ["bit.ly", "tinyurl.com", "t.co", "rb.gy", "is.gd", "shorturl.at"];
    if (shorteners.some((s) => raw.toLowerCase().includes(s))) {
      score += 25;
      reasons.push("Uses a URL shortener to hide the actual destination.");
    }

    const riskyTLDs = [".xyz", ".top", ".zip", ".click", ".gq", ".tk", ".ru"];
    if (riskyTLDs.some((tld) => raw.toLowerCase().includes(tld))) {
      score += 25;
      reasons.push("Domain uses a high-risk extension often linked to scams.");
    }

    const phishingWords = ["kyc", "verify", "bank", "login", "otp", "update", "free", "reward", "suspend"];
    const matched = phishingWords.filter((w) => raw.toLowerCase().includes(w));
    if (matched.length > 0) {
      score += Math.min(35, matched.length * 15);
      reasons.push(`Suspicious keywords found in link: ${matched.join(", ")}.`);
    }
  } else {
    reasons.push("Contains plain text (no clickable web link or payment request).");
  }

  score = Math.min(100, score);

  let level = "Safe";
  if (score >= 60) level = "High Risk";
  else if (score >= 25) level = "Suspicious";

  if (reasons.length === 0) {
    reasons.push("No common phishing or malware patterns detected.");
  }

  return { raw, score, level, reasons };
}