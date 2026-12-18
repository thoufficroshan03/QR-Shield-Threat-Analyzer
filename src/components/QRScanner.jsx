import { useState } from "react";
import { Scanner } from "@yudiel/react-qr-scanner";
import jsQR from "jsqr";
import { Camera, Upload, ScanLine, FlaskConical } from "lucide-react";
import { motion } from "motion/react";
import { analyzeQR } from "../utils/qrAnalyzer";
import { saveToHistory } from "../utils/history";
import ResultCard from "./ResultCard";

const SAMPLE_QRS = [
  { label: "Safe Website", data: "https://www.google.com" },
  { label: "Fake UPI Refund", data: "upi://pay?pa=refund@okaxis&pn=CashbackPrize&am=4999" },
  { label: "Phishing Short Link", data: "http://bit.ly/urgent-bank-kyc-update" },
];

export default function QRScanner({ onNewScan }) {
  const [mode, setMode] = useState("upload");
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [previewUrl, setPreviewUrl] = useState(null);

  const finishScan = (data, imageDataUrl = null) => {
    const res = analyzeQR(data);
    setResult(res);
    saveToHistory("QR", data, res, imageDataUrl);
    onNewScan?.();
  };

  const handleImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setResult(null);
    setPreviewUrl(URL.createObjectURL(file));
    setScanning(true);

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement("canvas");
        const ctx = canvas.getContext("2d");
        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height);

        setTimeout(() => {
          setScanning(false);
          if (code && code.data) {
            finishScan(code.data, event.target.result);
          } else {
            setError("Could not detect a QR code. Please upload a clearer image.");
          }
        }, 900);
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="panel-card">
      <div className="page-heading">
        <h2>QR Code Scanner</h2>
        <p>Upload a QR screenshot, scan live with your camera, or try sample data below.</p>
      </div>

      <div className="mode-toggle">
        <button
          className={`mode-btn ${mode === "upload" ? "active" : ""}`}
          onClick={() => {
            setMode("upload");
            setResult(null);
            setError("");
          }}
        >
          <Upload size={16} /> Upload QR
        </button>
        <button
          className={`mode-btn ${mode === "camera" ? "active" : ""}`}
          onClick={() => {
            setMode("camera");
            setResult(null);
            setError("");
            setPreviewUrl(null);
          }}
        >
          <Camera size={16} /> Live Camera
        </button>
      </div>

      {mode === "upload" ? (
        <label className="upload-zone">
          <input type="file" accept="image/*" onChange={handleImageUpload} hidden />
          {previewUrl ? (
            <div className="preview-wrapper">
              <img src={previewUrl} alt="Uploaded QR" className="qr-preview" />
              {scanning && (
                <motion.div
                  className="laser-line"
                  initial={{ top: "0%" }}
                  animate={{ top: ["0%", "96%", "0%"] }}
                  transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }}
                />
              )}
            </div>
          ) : (
            <div className="upload-placeholder">
              <ScanLine size={40} className="accent-icon" />
              <p>Tap to upload a QR image</p>
              <span>PNG, JPG, WebP supported</span>
            </div>
          )}
        </label>
      ) : (
        <div className="camera-box">
          <Scanner
            onScan={(detected) => {
              const raw = detected?.[0]?.rawValue;
              if (raw && result?.raw !== raw) finishScan(raw);
            }}
            onError={() => setError("Camera permission denied or unavailable.")}
          />
        </div>
      )}

      {/* One-Click Example Data Trials */}
      <div className="sample-box">
        <span className="sample-label">
          <FlaskConical size={14} /> Try Example Data:
        </span>
        <div className="sample-chips">
          {SAMPLE_QRS.map((s) => (
            <button
              key={s.label}
              className="sample-btn"
              onClick={() => {
                setError("");
                finishScan(s.data);
              }}
            >
              {s.label}
            </button>
          ))}
        </div>
      </div>

      {scanning && <p className="status-text">Scanning QR for threats...</p>}
      {error && <p className="error-text">{error}</p>}
      {result && <ResultCard result={result} />}
    </div>
  );
}