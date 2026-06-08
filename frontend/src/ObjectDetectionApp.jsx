import { useState, useRef, useCallback } from "react";

const COLORS = ["#EF4444", "#22C55E", "#3B82F6", "#F59E0B", "#A855F7", "#EC4899", "#14B8A6"];

const NAV_ITEMS = [
  { icon: "🏠", label: "Home", id: "home" },
  { icon: "🕐", label: "History", id: "history" },
  { icon: "📊", label: "Analytics", id: "analytics" },
  { icon: "ℹ️", label: "About", id: "about" },
];

const TIPS = [
  "Upload clear, well-lit images for better detection",
  "Supported formats: JPG, PNG, JPEG",
  "Maximum file size: 10MB",
  "Model works best with common everyday objects",
];

const HOW_IT_WORKS = [
  { icon: "🖼️", step: "1. Upload Image", desc: "Upload or drag & drop your image" },
  { icon: "⚙️", step: "2. AI Processing", desc: "Our AI model processes the image" },
  { icon: "🎯", step: "3. Object Detection", desc: "Objects are detected and labeled" },
  { icon: "📥", step: "4. Get Results", desc: "View and download the results" },
];

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL;

function drawBoundingBoxes(canvas, image, detections) {
  const ctx = canvas.getContext("2d");
  canvas.width = image.naturalWidth || image.width;
  canvas.height = image.naturalHeight || image.height;
  ctx.drawImage(image, 0, 0);
  detections.forEach((det, i) => {
    const color = COLORS[i % COLORS.length];
    const { x1, y1, x2, y2 } = det.bbox;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(2, canvas.width * 0.003);
    ctx.strokeRect(x1, y1, x2 - x1, y2 - y1);
    const label = `${det.label} ${(det.confidence * 100).toFixed(0)}%`;
    const fontSize = Math.max(12, canvas.width * 0.018);
    ctx.font = `bold ${fontSize}px sans-serif`;
    const tw = ctx.measureText(label).width;
    ctx.fillStyle = color;
    ctx.fillRect(x1, y1 - fontSize - 6, tw + 10, fontSize + 8);
    ctx.fillStyle = "#fff";
    ctx.fillText(label, x1 + 5, y1 - 4);
  });
}

export default function ObjectDetectionApp() {
  const [activeNav, setActiveNav] = useState("home");
  const [isDragging, setIsDragging] = useState(false);
  const [uploadedImage, setUploadedImage] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [detections, setDetections] = useState(null);
  const [resultImageUrl, setResultImageUrl] = useState(null);
  const [fileObject, setFileObject] = useState(null);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);
  const canvasRef = useRef(null);
  const imgRef = useRef(null);

  const handleFile = useCallback((file) => {
    if (!file || !file.type.startsWith("image/")) {
      setError("Please upload a valid image file (JPG, PNG, JPEG).");
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setError("File size exceeds 10MB limit.");
      return;
    }

    setError(null);
    setDetections(null);
    setResultImageUrl(null);

    setFileObject(file);

    const reader = new FileReader();

    reader.onload = (e) => {
      setUploadedImage(e.target.result);
    };

    reader.readAsDataURL(file);
  }, []);

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    handleFile(e.dataTransfer.files[0]);
  };

  const analyzeImage = async () => {
    if (!fileObject) return;

    setIsAnalyzing(true);
    setError(null);
    setDetections(null);
    setResultImageUrl(null);

    try {
      const formData = new FormData();

      formData.append("file", fileObject);

      const response = await fetch(
        `${API_BASE_URL}/predict/`,
        {
          method: "POST",
          body: formData,
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        console.error(errorText);
        throw new Error("Prediction failed");
      }

      const result = await response.json();

      console.log("Prediction Result:", result);

      setDetections(result.detections);

      setResultImageUrl(
        `data:image/jpeg;base64,${result.annotated_image}`
      );

  } catch (err) {
    console.error(err);
    setError("Detection failed. Please try again.");
  } finally {
    setIsAnalyzing(false);
  }
};

  const downloadResult = () => {
    if (!resultImageUrl) return;
    const a = document.createElement("a");
    a.href = resultImageUrl;
    a.download = "detection_result.png";
    a.click();
  };

  const reset = () => {
    setUploadedImage(null);
    setDetections(null);
    setResultImageUrl(null);
    setFileObject(null);
    setError(null);
  };

  return (
    <div style={{ display: "flex", height: "100vh", fontFamily: "'DM Sans', 'Outfit', sans-serif", background: "#F8F7F4", color: "#1a1a1a" }}>
      <link href="https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600&family=Space+Grotesk:wght@500;600&display=swap" rel="stylesheet" />

      {/* Sidebar */}
      <aside style={{ width: 220, background: "#0F1117", display: "flex", flexDirection: "column", padding: "1.5rem 0", flexShrink: 0 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "0 1.5rem 2rem" }}>
          <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg, #6366F1, #8B5CF6)", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16 }}>🎯</div>
          <span style={{ color: "#fff", fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600, fontSize: 15 }}>Object Detection</span>
        </div>
        <nav style={{ flex: 1 }}>
          {NAV_ITEMS.map((item) => (
            <button key={item.id} onClick={() => setActiveNav(item.id)} style={{ width: "100%", display: "flex", alignItems: "center", gap: 12, padding: "10px 1.5rem", border: "none", background: activeNav === item.id ? "rgba(99,102,241,0.2)" : "transparent", color: activeNav === item.id ? "#A5B4FC" : "#9CA3AF", cursor: "pointer", fontSize: 14, fontFamily: "inherit", borderLeft: activeNav === item.id ? "3px solid #6366F1" : "3px solid transparent", transition: "all 0.15s" }}>
              <span>{item.icon}</span>
              {item.label}
            </button>
          ))}
        </nav>
        <div style={{ padding: "1rem 1.5rem", borderTop: "1px solid rgba(255,255,255,0.08)", color: "#4B5563", fontSize: 11 }}>© 2024 Object Detection App</div>
      </aside>

      {/* Main */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", overflow: "hidden" }}>
        {/* Header */}
        <header style={{ background: "#fff", borderBottom: "1px solid #E5E7EB", padding: "0 2rem", height: 60, display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <span style={{ fontSize: 20 }}>☰</span>
            <h1 style={{ margin: 0, fontSize: 17, fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600 }}>Object Detection App</h1>
          </div>
          <div style={{ width: 36, height: 36, borderRadius: "50%", background: "linear-gradient(135deg, #6366F1, #8B5CF6)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: 13, fontWeight: 600 }}>AD</div>
        </header>

        {/* Content */}
        <main style={{ flex: 1, overflow: "auto", padding: "2rem" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "2rem", maxWidth: 1200 }}>
            {/* Left */}
            <div>
              <h2 style={{ margin: "0 0 0.4rem", fontSize: 26, fontFamily: "'Space Grotesk', sans-serif", fontWeight: 600 }}>Detect Objects in Images</h2>
              <p style={{ margin: "0 0 1.5rem", color: "#6B7280", fontSize: 14 }}>Upload an image and our AI model will detect objects within the image.</p>

              {/* Upload */}
              <div style={{ background: "#fff", borderRadius: 12, padding: "1.5rem", marginBottom: "1.5rem", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
                <h3 style={{ margin: "0 0 1rem", fontSize: 15, fontWeight: 600 }}>Upload Image</h3>
                {!uploadedImage ? (
                  <div
                    onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                    onDragLeave={() => setIsDragging(false)}
                    onDrop={handleDrop}
                    onClick={() => fileInputRef.current?.click()}
                    style={{ border: `2px dashed ${isDragging ? "#6366F1" : "#D1D5DB"}`, borderRadius: 10, padding: "2.5rem 1rem", textAlign: "center", cursor: "pointer", background: isDragging ? "rgba(99,102,241,0.04)" : "transparent", transition: "all 0.15s" }}
                  >
                    <div style={{ fontSize: 40, marginBottom: 12 }}>☁️</div>
                    <p style={{ margin: "0 0 0.5rem", color: "#6B7280", fontSize: 14 }}>Drag & drop an image here</p>
                    <p style={{ margin: "0 0 1rem", color: "#9CA3AF", fontSize: 13 }}>or</p>
                    <button style={{ background: "#6366F1", color: "#fff", border: "none", borderRadius: 8, padding: "9px 20px", fontSize: 14, fontWeight: 500, cursor: "pointer", fontFamily: "inherit" }}>Browse Files</button>
                    <p style={{ margin: "1rem 0 0", color: "#9CA3AF", fontSize: 12 }}>Supports: JPG, PNG, JPEG (Max 10MB)</p>
                    <input ref={fileInputRef} type="file" accept="image/*" style={{ display: "none" }} onChange={(e) => handleFile(e.target.files[0])} />
                  </div>
                ) : (
                  <div>
                    <img src={uploadedImage} alt="Uploaded" style={{ width: "100%", borderRadius: 8, marginBottom: 12, maxHeight: 220, objectFit: "cover" }} />
                    <div style={{ display: "flex", gap: 8 }}>
                      <button onClick={analyzeImage} disabled={isAnalyzing} style={{ flex: 1, background: isAnalyzing ? "#9CA3AF" : "#6366F1", color: "#fff", border: "none", borderRadius: 8, padding: "10px", fontSize: 14, fontWeight: 500, cursor: isAnalyzing ? "not-allowed" : "pointer", fontFamily: "inherit" }}>
                        {isAnalyzing ? "⏳ Analyzing..." : "🔍 Detect Objects"}
                      </button>
                      <button onClick={reset} style={{ background: "#F3F4F6", border: "none", borderRadius: 8, padding: "10px 14px", fontSize: 14, cursor: "pointer", color: "#6B7280", fontFamily: "inherit" }}>✕</button>
                    </div>
                  </div>
                )}
                {error && <p style={{ color: "#EF4444", fontSize: 13, marginTop: 10 }}>{error}</p>}
              </div>

              {/* Tips */}
              <div style={{ background: "#fff", borderRadius: 12, padding: "1.25rem 1.5rem", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
                <h3 style={{ margin: "0 0 0.75rem", fontSize: 14, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>💡 Tips</h3>
                <ul style={{ margin: 0, padding: "0 0 0 1rem" }}>
                  {TIPS.map((t, i) => <li key={i} style={{ fontSize: 13, color: "#6B7280", marginBottom: 6 }}>{t}</li>)}
                </ul>
              </div>
            </div>

            {/* Right */}
            <div>
              {/* Detection Result */}
              <div style={{ background: "#fff", borderRadius: 12, padding: "1.5rem", marginBottom: "1.5rem", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "1rem" }}>
                  <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>Detection Result</h3>
                  {resultImageUrl && (
                    <button onClick={downloadResult} style={{ background: "#6366F1", color: "#fff", border: "none", borderRadius: 8, padding: "7px 14px", fontSize: 13, cursor: "pointer", fontFamily: "inherit", fontWeight: 500, display: "flex", alignItems: "center", gap: 6 }}>
                      ⬇ Download Result
                    </button>
                  )}
                </div>

                {isAnalyzing ? (
                  <div style={{ height: 280, background: "#F9FAFB", borderRadius: 8, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 12 }}>
                    <div style={{ width: 40, height: 40, border: "3px solid #E5E7EB", borderTop: "3px solid #6366F1", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                    <p style={{ color: "#6B7280", fontSize: 14, margin: 0 }}>Running AI detection...</p>
                    <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
                  </div>
                ) : resultImageUrl ? (
                  <img src={resultImageUrl} alt="Detection result" style={{ width: "100%", borderRadius: 8, maxHeight: 320, objectFit: "contain" }} />
                ) : (
                  <div style={{ height: 280, background: "#F9FAFB", borderRadius: 8, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 8 }}>
                    <span style={{ fontSize: 48, opacity: 0.3 }}>🎯</span>
                    <p style={{ color: "#9CA3AF", fontSize: 14, margin: 0 }}>Upload and analyze an image to see results</p>
                  </div>
                )}
              </div>

              {/* Detected Objects Table */}
              {detections && detections.length > 0 && (
                <div style={{ background: "#fff", borderRadius: 12, padding: "1.5rem", boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
                  <h3 style={{ margin: "0 0 1rem", fontSize: 15, fontWeight: 600 }}>Detected Objects</h3>
                  <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 14 }}>
                    <thead>
                      <tr style={{ borderBottom: "1px solid #E5E7EB" }}>
                        {["#", "Object", "Confidence", "Bounding Box"].map((h) => (
                          <th key={h} style={{ textAlign: "left", padding: "8px 10px", color: "#6B7280", fontWeight: 500, fontSize: 13 }}>{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {detections.map((det, i) => (
                        <tr key={i} style={{ borderBottom: "1px solid #F3F4F6" }}>
                          <td style={{ padding: "10px 10px", color: "#9CA3AF" }}>{i + 1}</td>
                          <td style={{ padding: "10px 10px" }}>
                            <span style={{ display: "inline-flex", alignItems: "center", gap: 8 }}>
                              <span style={{ width: 10, height: 10, borderRadius: "50%", background: COLORS[i % COLORS.length], flexShrink: 0 }} />
                              {det.label}
                            </span>
                          </td>
                          <td style={{ padding: "10px 10px", fontWeight: 500 }}>{(det.confidence * 100).toFixed(2)}%</td>
                          <td style={{ padding: "10px 10px", color: "#6B7280", fontSize: 12, fontFamily: "monospace" }}>
                            ({det.bbox.x1}, {det.bbox.y1}) ({det.bbox.x2}, {det.bbox.y2})
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {detections && detections.length === 0 && (
                <div style={{ background: "#FEF3C7", borderRadius: 12, padding: "1.25rem", textAlign: "center", color: "#92400E", fontSize: 14 }}>
                  No objects detected. Try a different image.
                </div>
              )}
            </div>
          </div>

          {/* How It Works */}
          <div style={{ background: "#fff", borderRadius: 12, padding: "1.5rem 2rem", marginTop: "2rem", maxWidth: 1200, boxShadow: "0 1px 3px rgba(0,0,0,0.06)" }}>
            <h3 style={{ margin: "0 0 1.5rem", fontSize: 16, fontWeight: 600 }}>How It Works</h3>
            <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: "1rem" }}>
              {HOW_IT_WORKS.map((item, i) => (
                <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 12 }}>
                  <div style={{ width: 40, height: 40, borderRadius: "50%", background: "#F3F4F6", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>{item.icon}</div>
                  <div>
                    <p style={{ margin: "0 0 2px", fontSize: 13, fontWeight: 600 }}>{item.step}</p>
                    <p style={{ margin: 0, fontSize: 12, color: "#6B7280" }}>{item.desc}</p>
                  </div>
                  {i < 3 && <span style={{ color: "#D1D5DB", fontSize: 20, alignSelf: "center", marginLeft: "auto" }}>→</span>}
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>

      {/* Hidden canvas for drawing bounding boxes */}
      <canvas ref={canvasRef} style={{ display: "none" }} />
    </div>
  );
}
