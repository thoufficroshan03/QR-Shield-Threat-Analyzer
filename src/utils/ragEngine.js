import { analyzeQR } from "./qrAnalyzer";
import { analyzeEmail } from "./emailAnalyzer";

const OUT_OF_BOUND_MSG =
  "I'm Shield AI, built specifically for QR Shield and cybersecurity safety. I can only help with QR code scans, UPI/phishing scams, email ID checks, suspicious messages, your scan history, how to use this website, or reporting cyber fraud (1930).";

const HOW_TO_USE_MSG = `Here is the step-by-step guide to using QR Shield:
1. QR Check: Go to the "QR Check" tab. Upload a QR image/screenshot, switch to "Live Camera", or click a Sample Trial button.
2. Review Threat Score: Check the color-coded threat meter (Safe / Suspicious / High Risk), read "Why this rating?", and use "Copy Safely" instead of clicking risky links.
3. Email ID Check: Open "ID Check", type or paste a sender email (or tap a sample button), and click "Check Email ID" to spot spoofed domains.
4. Message Check: Open "Message", paste any SMS/WhatsApp/email content (or try a sample), and click "Analyze Message" to detect urgency traps and hidden URLs.
5. Scan History: Open "History" to review or clear all your past scans saved locally in your browser.
6. Shield AI: Ask me anytime about scams, paste a link/email directly in this chat, or type "1930" to know how to report fraud.`;

const KNOWLEDGE_BASE = [
  {
    id: "upi-scam",
    title: "UPI QR Code Scams",
    tags: ["upi", "payment", "refund", "cashback", "gpay", "phonepe", "paytm", "pin", "pay", "amount"],
    content:
      "UPI QR codes are strictly meant for sending money—never for receiving refunds or cashback. Never enter your UPI PIN to receive money. Always verify the payee name and fixed amount shown by QR Shield before paying.",
  },
  {
    id: "url-shortener",
    title: "Shortened & Hidden Links",
    tags: ["bit.ly", "tinyurl", "short", "shortener", "shortened", "redirect", "t.co", "rb.gy", "is.gd"],
    content:
      "URL shorteners hide the real destination website. Attackers use them in QR codes and SMS to send users to fake banking or login pages. Use QR Shield's Copy Safely button instead of opening unknown links directly.",
  },
  {
    id: "http-vs-https",
    title: "HTTP vs HTTPS Security",
    tags: ["http", "https", "ssl", "tls", "encrypt", "unencrypted", "padlock"],
    content:
      "HTTP connections are unencrypted, so attackers on the same network can read or alter data. Always prefer HTTPS, though remember even HTTPS sites can still be phishing pages if the domain name looks suspicious.",
  },
  {
    id: "email-spoofing",
    title: "Email Spoofing & Lookalike Domains",
    tags: ["email", "spoof", "spoofing", "sender", "domain", "lookalike", "gmai1", "typo", "xyz"],
    content:
      "Scammers use lookalike domains (like gmai1.com or sbi-alerts.xyz) and free email providers with official-sounding names. Always inspect the exact spelling of the domain after the '@' symbol before trusting an email.",
  },
  {
    id: "phishing-urgency",
    title: "Urgency & KYC Phishing Traps",
    tags: ["urgent", "kyc", "blocked", "suspended", "otp", "password", "lottery", "prize", "sms", "whatsapp"],
    content:
      "Phishing messages create panic with phrases like 'account suspended', 'urgent KYC update', or 'claim prize'. Never share OTPs, passwords, or click links inside urgent SMS or WhatsApp messages.",
  },
  {
    id: "ip-address-url",
    title: "Raw IP Address Links",
    tags: ["ip", "ip address", "192", "raw ip", "malware"],
    content:
      "Legitimate companies use verified domain names, not raw IP addresses (like http://123.45.67.89). Links using raw IPs are commonly used for malware delivery or temporary phishing servers.",
  },
  {
    id: "report-cybercrime",
    title: "How to Report Cyber Fraud in India",
    tags: ["report", "complaint", "police", "1930", "scammed", "lost", "cybercrime", "freeze", "fraud"],
    content:
      "If you lost money or clicked a scam link in India, call the National Cyber Crime Helpline at 1930 immediately or file a complaint at cybercrime.gov.in. Reporting quickly improves the chance of freezing the transaction.",
  },
  {
    id: "qr-shield-app",
    title: "About QR Shield",
    tags: ["qr shield", "privacy", "upload", "local", "browser", "camera", "history", "data"],
    content:
      "QR Shield analyzes QR images, live camera scans, email IDs, and messages directly inside your browser. No images or messages are uploaded to any server, and scan history is stored locally on your device.",
  },
];

function tokenize(text) {
  return (text || "")
    .toLowerCase()
    .replace(/[^a-z0-9.@\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2);
}

export function generateRAGResponse(query, history = []) {
  const raw = (query || "").trim();
  const qLower = raw.toLowerCase();

  if (!raw) {
    return { text: "Please type a question related to QR Shield, or paste a link/email ID to check.", sources: [] };
  }

  // 1. How to use the website (step-by-step)
  if (
    /(how to use|how do i use|use this|use panrathu|epdi use|yepdi use|guide|steps|tutorial|walkthrough|help me use)/.test(
      qLower
    )
  ) {
    return {
      text: HOW_TO_USE_MSG,
      sources: ["QR Shield Guide"],
    };
  }

  // 2. Greetings & Small Talk
  if (/^(hi|hello|hey|yo|macha|vanakkam|hai)\b/.test(qLower)) {
    return {
      text: "Hey! I'm Shield AI. Ask me \"How to use this website?\" for a step-by-step guide, paste any link/email to check, or ask about UPI/phishing scams.",
      sources: ["Shield AI"],
    };
  }
  if (/^(thanks|thank you|thx|ok|okay|cool|super|nice)\b/.test(qLower)) {
    return {
      text: "Glad to help! Stay safe out there. Let me know if you want to check another QR, link, or email.",
      sources: ["Shield AI"],
    };
  }

  // 3. Direct URL or UPI link pasted inside chat
  const urlMatch = raw.match(/(upi:\/\/pay[^\s]+|https?:\/\/[^\s]+)/i);
  if (urlMatch) {
    const res = analyzeQR(urlMatch[0]);
    return {
      text: `Live Threat Check: **${res.level} (${res.score}/100)**\n• ${res.reasons.join("\n• ")}`,
      sources: ["Live QR/URL Analyzer"],
    };
  }

  // 4. Direct Email ID pasted inside chat
  const emailMatch = raw.match(/[^\s@]+@[^\s@]+\.[^\s@]+/);
  if (emailMatch && raw.split(/\s+/).length <= 5) {
    const res = analyzeEmail(emailMatch[0], "");
    return {
      text: `Email ID Check (${emailMatch[0]}): **${res.level} (${res.score}/100)**\n• ${res.reasons.join("\n• ")}`,
      sources: ["Live Email Analyzer"],
    };
  }

  // 5. Scan History Questions
  if (/(last|recent|latest|previous|my scan|history|score|what did i scan)/.test(qLower)) {
    if (history.length === 0) {
      return {
        text: "You haven't scanned anything yet. Try the Sample Trial buttons on QR Check, ID Check, or Message to run your first scan!",
        sources: ["Scan History"],
      };
    }
    const latest = history[0];
    return {
      text: `Your latest **${latest.type}** scan (${latest.time}):\n• Verdict: **${latest.level} (${latest.score}/100)**\n• Input: ${latest.input}\n• Finding: ${latest.reasons[0]}`,
      sources: [`Latest ${latest.type} Scan`],
    };
  }

  // 6. Focused Knowledge Base Retrieval
  const qTokens = tokenize(raw);
  const scoredDocs = KNOWLEDGE_BASE.map((doc) => {
    let score = 0;
    doc.tags.forEach((tag) => {
      if (qLower.includes(tag)) score += 4;
    });
    const docText = (doc.title + " " + doc.content).toLowerCase();
    qTokens.forEach((tok) => {
      if (docText.includes(tok)) score += 1;
    });
    return { ...doc, score };
  })
    .filter((d) => d.score >= 3)
    .sort((a, b) => b.score - a.score);

  if (scoredDocs.length > 0) {
    const top = scoredDocs[0];
    return {
      text: `${top.title}: ${top.content}`,
      sources: [top.title],
    };
  }

  // 7. Strict Out-of-Bound Default Message
  return {
    text: OUT_OF_BOUND_MSG,
    sources: ["Scope Guard"],
  };
}