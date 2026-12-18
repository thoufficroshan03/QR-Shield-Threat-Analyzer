from flask import Flask, request, jsonify
from flask_cors import CORS
import requests
from bs4 import BeautifulSoup
from urllib.parse import urlparse
import re

app = Flask(__name__)
CORS(app)  # Allow React frontend to call this API

SHORTENERS = {"bit.ly", "tinyurl.com", "t.co", "rb.gy", "is.gd", "shorturl.at", "cutt.ly"}
RISKY_TLDS = {".xyz", ".top", ".tk", ".ml", ".ga", ".cf", ".gq", ".click", ".buzz", ".work"}
PHISHING_WORDS = [
    "kyc", "otp", "verify", "urgent", "blocked", "suspended",
    "prize", "lottery", "refund", "cashback", "login", "password", "upi", "pin"
]

@app.route("/", methods=["GET"])
def home():
    return jsonify({"status": "QR Shield Backend is running!"})

@app.route("/api/check-link", methods=["POST"])
def check_link():
    data = request.get_json() or {}
    raw_url = (data.get("url") or "").strip()

    if not raw_url:
        return jsonify({"error": "Please provide a valid URL."}), 400

    # Add http:// if user forgot protocol
    if not raw_url.startswith(("http://", "https://")):
        raw_url = "https://" + raw_url

    parsed_initial = urlparse(raw_url)
    domain_initial = parsed_initial.netloc.lower().replace("www.", "")

    score = 0
    reasons = []
    final_url = raw_url
    page_title = "Unavailable"
    meta_desc = "No description found."
    status_code = None
    reachable = False

    # 1. Check if shortened URL
    if domain_initial in SHORTENERS:
        score += 25
        reasons.append(f"Uses a URL shortener ({domain_initial}) to hide the real destination.")

    # 2. Safely fetch the page (no JS execution, strict timeout)
    headers = {
        "User-Agent": "Mozilla/5.0 (compatible; QRShieldBot/1.0; +https://qr-shield.local)"
    }
    try:
        resp = requests.get(raw_url, headers=headers, timeout=6, allow_redirects=True)
        final_url = resp.url
        status_code = resp.status_code
        reachable = True

        # Check if redirected to a different domain
        parsed_final = urlparse(final_url)
        final_domain = parsed_final.netloc.lower().replace("www.", "")
        if final_domain != domain_initial:
            score += 20
            reasons.append(f"Redirects to a different domain: {final_domain}")

        # Parse title & description safely
        content_type = resp.headers.get("Content-Type", "")
        if "text/html" in content_type:
            soup = BeautifulSoup(resp.text[:50000], "html.parser")
            if soup.title and soup.title.string:
                page_title = soup.title.string.strip()[:120]
            meta = soup.find("meta", attrs={"name": "description"})
            if meta and meta.get("content"):
                meta_desc = meta["content"].strip()[:200]

            body_text = soup.get_text(" ", strip=True).lower()[:5000]
            found_words = [w for w in PHISHING_WORDS if w in body_text]
            if len(found_words) >= 3:
                score += 30
                reasons.append(f"Page contains urgent/sensitive keywords: {', '.join(found_words[:5])}")
            elif len(found_words) >= 1:
                score += 10
                reasons.append(f"Mentions sensitive terms: {', '.join(found_words)}")

    except requests.exceptions.SSLError:
        score += 40
        reasons.append("SSL certificate error — connection is not secure.")
    except requests.exceptions.RequestException:
        reasons.append("Could not reach the website (timeout, blocked, or offline).")

    # 3. Check final URL security signals
    parsed_final = urlparse(final_url)
    final_domain = parsed_final.netloc.lower()

    if parsed_final.scheme != "https":
        score += 25
        reasons.append("Unencrypted HTTP connection (not HTTPS).")

    # Raw IP check
    if re.match(r"^\d{1,3}(\.\d{1,3}){3}(:\d+)?$", final_domain):
        score += 35
        reasons.append("Uses a raw IP address instead of a proper domain name.")

    # Risky TLD check
    for tld in RISKY_TLDS:
        if final_domain.endswith(tld):
            score += 25
            reasons.append(f"Uses a high-risk domain extension ({tld}).")
            break

    # Final score & verdict
    score = min(score, 100)
    if score >= 60:
        level = "High Risk"
        advice = "Do NOT click or enter any personal details on this link."
    elif score >= 30:
        level = "Suspicious"
        advice = "Be cautious. Verify the sender before opening this link."
    else:
        level = "Safe"
        advice = "No major threats detected. Generally safe to open."

    if not reasons:
        reasons.append("Uses HTTPS with no suspicious redirects or phishing keywords detected.")

    return jsonify({
        "raw": raw_url,
        "finalUrl": final_url,
        "title": page_title,
        "description": meta_desc,
        "statusCode": status_code,
        "reachable": reachable,
        "score": score,
        "level": level,
        "advice": advice,
        "reasons": reasons,
    })

if __name__ == "__main__":
    app.run(port=5000, debug=True)