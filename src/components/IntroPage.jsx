import {
  ShieldCheck,
  QrCode,
  Link2,
  AtSign,
  MessageSquareWarning,
  ArrowRight,
  Zap,
  Lock,
  Eye,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  ScanLine,
  MailWarning,
  Smartphone,
} from "lucide-react";
import { motion } from "motion/react";

export default function IntroPage({ onStart }) {
  const features = [
    {
      icon: QrCode,
      title: "QR Code Shield",
      desc: "Upload screenshots or scan live with your camera to uncover hidden UPI amounts, redirects, and risky URLs before paying.",
      action: () => onStart("qr"),
      cta: "Open QR Scanner",
    },
    {
      icon: Link2,
      title: "Suspicious Link Checker",
      desc: "Paste any shortened or unknown URL to safely inspect redirects, page title, and threat score before opening it.",
      action: () => onStart("link"),
      cta: "Inspect Link",
    },
    {
      icon: AtSign,
      title: "Email ID Verifier",
      desc: "Spot spoofed sender domains, lookalike typos (like gmai1.com), and suspicious free email headers used in banking scams.",
      action: () => onStart("email"),
      cta: "Check Email ID",
    },
    {
      icon: MessageSquareWarning,
      title: "Message Analyzer",
      desc: "Paste SMS, WhatsApp texts, or email bodies to detect panic/urgency words, fake KYC deadlines, and hidden phishing links.",
      action: () => onStart("message"),
      cta: "Analyze Message",
    },
  ];

  const steps = [
    { num: "01", title: "Input", desc: "Upload a QR, paste a link, use live camera, or try sample data." },
    { num: "02", title: "Inspect", desc: "Scans URLs, redirects, UPI tags, domains & urgency patterns." },
    { num: "03", title: "Score", desc: "Clear threat rating: Safe, Suspicious, or High Risk." },
    { num: "04", title: "Act Safely", desc: "Inspect safely instead of opening risky links directly." },
  ];

  return (
    <motion.div
      className="landing-page"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.35 }}
    >
      {/* Top Navbar */}
      <header className="landing-nav">
        <div className="landing-nav-inner">
          <div className="landing-brand">
            <div className="brand-icon">
              <ShieldCheck size={20} />
            </div>
            <span>QR Shield</span>
          </div>
          <nav className="landing-links">
            <button onClick={() => onStart("qr")}>QR Check</button>
            <button onClick={() => onStart("link")}>Link Check</button>
            <button onClick={() => onStart("email")}>ID Check</button>
            <button onClick={() => onStart("message")}>Message</button>
            <button onClick={() => onStart("history")}>History</button>
          </nav>
          <button className="primary-btn landing-nav-cta" onClick={() => onStart("qr")}>
            Launch App <ArrowRight size={16} />
          </button>
        </div>
      </header>

      {/* Hero Section: Full Horizontal 2-Column */}
      <section className="landing-hero">
        <div className="hero-left">
          <div className="status-pill">
            <span className="pulse-dot" />
            QR • LINK • EMAIL • MESSAGE GUARD
          </div>
          <h1 className="hero-title">
            Scan Before You Trust. <span>Stop Scams</span> Before They Strike.
          </h1>
          <p className="hero-subtitle">
            QR Shield inspects QR codes, suspicious links, spoofed email IDs, and SMS/WhatsApp messages—fast, private, and built for everyday safety.
          </p>
          <div className="hero-actions">
            <button className="primary-btn intro-cta" onClick={() => onStart("qr")}>
              Launch QR Scanner <ArrowRight size={18} />
            </button>
            <button className="secondary-btn" onClick={() => onStart("link")}>
              Check a Link
            </button>
          </div>
          <div className="hero-trust-row">
            <span><Lock size={15} /> Safe Inspection</span>
            <span><Zap size={15} /> Instant Threat Score</span>
            <span><Eye size={15} /> UPI & Link Guard</span>
          </div>
        </div>

        {/* Right Side Visual Illustration Card */}
        <div className="hero-right">
          <div className="hero-visual-card">
            <div className="visual-top-bar">
              <span className="dot red" />
              <span className="dot yellow" />
              <span className="dot green" />
              <small>Live Threat Preview</small>
            </div>
            <div className="visual-scan-area">
              <div className="visual-qr-box">
                <ScanLine size={72} />
                <motion.div
                  className="visual-laser"
                  animate={{ top: ["8%", "88%", "8%"] }}
                  transition={{ duration: 2.2, repeat: Infinity, ease: "easeInOut" }}
                />
              </div>
              <div className="visual-result-stack">
                <div className="mini-alert safe">
                  <CheckCircle2 size={16} />
                  <span>google.com — <strong>Safe (0/100)</strong></span>
                </div>
                <div className="mini-alert warn">
                  <MailWarning size={16} />
                  <span>sbi-kyc.xyz — <strong>Suspicious</strong></span>
                </div>
                <div className="mini-alert danger">
                  <Smartphone size={16} />
                  <span>bit.ly/fake-kyc — <strong>High Risk</strong></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Tools: 4-Column Horizontal Grid */}
      <section className="landing-section">
        <div className="section-head">
          <span className="section-label">DEFENSE TOOLS</span>
          <h2>Everything You Need to Verify Safely</h2>
        </div>
        <div className="landing-grid-4">
          {features.map((f, i) => {
            const Icon = f.icon;
            return (
              <motion.div
                key={i}
                className="landing-feature-card"
                whileHover={{ y: -4 }}
                transition={{ type: "spring", stiffness: 260, damping: 20 }}
              >
                <div className="intro-feature-icon"><Icon size={22} /></div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
                <button className="card-link-btn" onClick={f.action}>
                  {f.cta} <ArrowRight size={14} />
                </button>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* How It Works: 4-Column Horizontal Flow */}
      <section className="landing-section">
        <div className="section-head">
          <span className="section-label">HOW IT WORKS</span>
          <h2>Simple 4-Step Verification Flow</h2>
        </div>
        <div className="landing-grid-4">
          {steps.map((s) => (
            <div key={s.num} className="step-card">
              <span className="step-num">{s.num}</span>
              <h4>{s.title}</h4>
              <p>{s.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Real-World Cyber Crime & Suspicious Message Awareness Gallery */}
      <section className="landing-section">
        <div className="section-head">
          <span className="section-label">CYBER CRIME & PHISHING AWARENESS</span>
          <h2>Common Digital Scams QR Shield Helps You Catch</h2>
        </div>
        <div className="visual-gallery-grid">
          <div className="visual-img-card">
            <div className="visual-img-wrap">
              <img
                src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80"
                alt="Cyber crime digital threat network"
                loading="lazy"
              />
            </div>
            <div className="visual-img-body">
              <h4>Cyber Crime Networks</h4>
              <p>Attackers hide malicious links inside everyday QR codes and spoofed portals to steal credentials.</p>
            </div>
          </div>

          <div className="visual-img-card">
            <div className="visual-img-wrap">
              <img
                src="https://images.unsplash.com/photo-1512941937669-90a1b58e7e9c?auto=format&fit=crop&w=800&q=80"
                alt="Suspicious SMS and WhatsApp message alert"
                loading="lazy"
              />
            </div>
            <div className="visual-img-body">
              <h4>Suspicious SMS & Alerts</h4>
              <p>Urgent KYC deadlines and lottery messages use panic words and shortened URLs to trap users.</p>
            </div>
          </div>

          <div className="visual-img-card">
            <div className="visual-img-wrap">
              <img
                src="https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80"
                alt="Online banking and UPI fraud protection"
                loading="lazy"
              />
            </div>
            <div className="visual-img-body">
              <h4>UPI & Banking Fraud</h4>
              <p>Fake refund QRs trick people into sending money—never enter your UPI PIN to receive cash.</p>
            </div>
          </div>

          <div className="visual-img-card">
            <div className="visual-img-wrap">
              <img
                src="https://images.unsplash.com/photo-1614064641938-3bbee52942c7?auto=format&fit=crop&w=800&q=80"
                alt="Phishing email and spoofed domain shield"
                loading="lazy"
              />
            </div>
            <div className="visual-img-body">
              <h4>Spoofed Email IDs</h4>
              <p>Scammers mimic trusted banks using lookalike domains and risky extensions like .xyz.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Awareness Do's and Don'ts: 2-Column Horizontal */}
      <section className="landing-section">
        <div className="section-head">
          <span className="section-label">CYBER SAFETY RULES</span>
          <h2>Quick Awareness Checklist</h2>
        </div>
        <div className="awareness-grid">
          <div className="awareness-card">
            <h3><CheckCircle2 size={18} color="#1d761c" /> Always Do</h3>
            <ul>
              <li>Check the payee name and amount before entering your UPI PIN.</li>
              <li>Verify sender domains after the "@" symbol in bank emails.</li>
              <li>Use QR Shield's <strong>Link Check</strong> to inspect shortened links before opening.</li>
            </ul>
          </div>
          <div className="awareness-card">
            <h3><XCircle size={18} color="#b91c1c" /> Never Do</h3>
            <ul>
              <li>Never scan a QR code expecting to <em>receive</em> a refund or prize.</li>
              <li>Never share OTPs or passwords via urgent SMS/WhatsApp links.</li>
              <li>Never trust shortened URLs (bit.ly, tinyurl) from unknown senders.</li>
            </ul>
          </div>
        </div>
      </section>

      {/* Emergency Helpline Banner */}
      <section className="landing-section">
        <div className="helpline-banner">
          <div>
            <div className="tips-title" style={{ marginBottom: 6 }}>
              <AlertTriangle size={16} /> EMERGENCY CYBER HELPLINE (INDIA)
            </div>
            <p style={{ margin: 0, color: "#152416", fontSize: "0.95rem" }}>
              If you lost money or clicked a scam link, call <strong>1930</strong> immediately or file a report at <strong>cybercrime.gov.in</strong>.
            </p>
          </div>
          <button className="primary-btn" onClick={() => onStart("qr")}>
            Start Scanning Now <ArrowRight size={16} />
          </button>
        </div>
      </section>
    </motion.div>
  );
}