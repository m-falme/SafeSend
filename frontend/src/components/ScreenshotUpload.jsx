import { useState, useRef } from "react";
import axios from "axios";

function ScreenshotUpload({ onTextExtracted, onImageUploaded }) {
  const [dragActive, setDragActive] = useState(false);
  const [extracting, setExtracting] = useState(false);
  const [extractedText, setExtractedText] = useState("");
  const [fileName, setFileName] = useState("");
  const inputRef = useRef(null);

  const processFile = async (file) => {
    if (!file) return;
    setFileName(file.name);
    setExtractedText("");
    setExtracting(true);

    const fileFormData = new FormData();
    fileFormData.append("file", file);

    try {
      const response = await axios.post("http://127.0.0.1:8000/extract-text", fileFormData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      const text = response.data.extracted_text || "";
      setExtractedText(text);
      onTextExtracted(text);
      if (onImageUploaded) {
        onImageUploaded(response.data.image_url || null);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setExtracting(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer.files[0];
    processFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = () => {
    setDragActive(false);
  };

  const handleInputChange = (e) => {
    const file = e.target.files[0];
    processFile(file);
  };

  return (
    <div>
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => inputRef.current.click()}
        style={{
          border: `1.5px dashed ${dragActive ? "var(--amber)" : "var(--border)"}`,
          borderRadius: "10px",
          padding: "24px",
          textAlign: "center",
          cursor: "pointer",
          background: dragActive ? "rgba(240,180,41,0.06)" : "var(--bg)",
          transition: "border-color 0.15s ease, background 0.15s ease",
        }}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={handleInputChange}
          style={{ display: "none" }}
        />

        <div style={{ fontSize: "13px", color: "var(--text-muted)" }}>
          {fileName ? (
            <span style={{ color: "var(--text)" }}>{fileName}</span>
          ) : (
            <>
              <div style={{ marginBottom: "6px" }}>
                <UploadIcon />
              </div>
              Drag a screenshot here, or click to browse
            </>
          )}
        </div>
      </div>

      {extracting && (
        <div style={{ fontSize: "12px", color: "var(--amber)", marginTop: "6px" }}>
          Extracting text...
        </div>
      )}

      {extractedText && !extracting && (
        <div
          className="mono"
          style={{
            fontSize: "12px",
            color: "var(--text-muted)",
            background: "var(--surface)",
            border: "1px solid var(--border)",
            borderRadius: "6px",
            padding: "8px",
            marginTop: "8px",
            maxHeight: "80px",
            overflowY: "auto",
          }}
        >
          {extractedText}
        </div>
      )}
    </div>
  );
}

function UploadIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" style={{ margin: "0 auto" }}>
      <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
      <polyline points="17 8 12 3 7 8" />
      <line x1="12" y1="3" x2="12" y2="15" />
    </svg>
  );
}

export default ScreenshotUpload;