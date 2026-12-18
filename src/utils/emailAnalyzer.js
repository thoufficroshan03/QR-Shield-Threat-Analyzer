import { analyzeQR } from "./qrAnalyzer";

export function analyzeEmail(senderEmail, content) {
  let score = 0;
  const reasons = [];
  const email = (senderEmail || "").trim().toLowerCase();
  const body = (content || "").trim();

  // 1. Sender Email Check
  if (email) {
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      score += 25;
      reasons.push("Sender email format looks invalid or malformed.");
    } else {
      const domain = email.split("@")[1];
      const riskyTLDs = [".xyz", ".top", ".click", ".zip", ".tk", ".gq", ".ru"];
      if (riskyTLDs.some((tld) => domain.endsWith(tld))) {
        score += 30;
        reasons.push(`Sender domain (${domain}) uses a high-risk extension.`);
      }

      if (/gmai1|yah00|paypa1|amaz0n|sbi-alert|hdfc-kyc|icici-update|support-\d+/i.test(domain)) {
        score += 45;
        reasons.push(`Potential spoofing or lookalike domain detected: ${domain}.`);
      }

      if (/(noreply|admin|security|alert).*(gmail|yahoo|outlook)\.com$/i.test(email)) {
        score += 25;
        reasons.push("Official-sounding sender name using a free public email provider.");
      }
    }
  }

  // 2. Urgency & Phishing Keywords in Content
  const urgencyWords = [
    "urgent",
    "immediately",
    "account suspended",
    "verify your account",
    "click here",
    "otp",
    "password",
    "kyc update",
    "bank account",
    "lottery",
    "won",
    "claim prize",
    "limited time",
    "blocked",
  ];

  const lowerBody = body.toLowerCase();
  const matchedWords = urgencyWords.filter((w) => lowerBody.includes(w));
  if (matchedWords.length > 0) {
    score += Math.min(45, matchedWords.length * 12);
    reasons.push(`Phishing/urgency phrases detected: ${matchedWords.join(", ")}.`);
  }

  // 3. Extract & Check Embedded URLs using QR Analyzer
  const urlRegex = /https?:\/\/[^\s"'<>]+/gi;
  const links = body.match(urlRegex) || [];
  if (links.length > 0) {
    reasons.push(`Found ${links.length} embedded link(s) in the email content.`);
    links.slice(0, 3).forEach((link) => {
      const linkCheck = analyzeQR(link);
      if (linkCheck.score >= 25) {
        score += Math.min(35, linkCheck.score);
        reasons.push(`Risky link found (${linkCheck.level}): ${link}`);
      }
    });
  }

  score = Math.min(100, score);

  let level = "Safe";
  if (score >= 60) level = "High Risk";
  else if (score >= 25) level = "Suspicious";

  if (reasons.length === 0) {
    reasons.push("No common phishing indicators found in sender ID or content.");
  }

  return {
    raw: email ? `${email}${links[0] ? ` | ${links[0]}` : ""}` : body.slice(0, 120),
    score,
    level,
    reasons,
  };
}