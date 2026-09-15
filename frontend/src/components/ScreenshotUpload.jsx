import { useState, useRef } from "react";
import axios from "axios";
import { Upload } from "lucide-react";
import { useToast } from "../context/ToastContext";
import { API_BASE_URL } from "../lib/api";

function ScreenshotUpload({ onTextExtracted, onImageUploaded }) {
  const { error: toastError } = useToast();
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
      const response = await axios.post(`${API_BASE_URL}/extract-text`, fileFormData, {
        headers: { "Content-Type": "multipart/form-data" },
        timeout: 45000,
      });
      const text = response.data.extracted_text || "";
      setExtractedText(text);
      onTextExtracted(text);
      if (onImageUploaded) onImageUploaded(response.data.image_url || null);
    } catch (err) {
      console.error(err);
      toastError("Couldn't read that screenshot. Try another image, or paste the chat text instead.");
    } finally {
      setExtracting(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    processFile(e.dataTransfer.files[0]);
  };

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload a screenshot as evidence"
        aria-busy={extracting}
        onDrop={handleDrop}
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onClick={() => inputRef.current.click()}
        onKeyDown={(e) => {
          // A div isn't a button, so Enter and Space don't activate it for
          // free the way they would on a real control.
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current.click();
          }
        }}
        className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border-2 border-dashed px-4 py-6 text-center transition-colors ${
          dragActive ? "border-primary bg-primary/5" : "border-border bg-muted/30"
        }`}
      >
        <input
          ref={inputRef}
          type="file"
          accept="image/*"
          onChange={(e) => processFile(e.target.files[0])}
          className="hidden"
        />
        {fileName ? (
          <span className="text-sm font-medium text-foreground">{fileName}</span>
        ) : (
          <>
            <Upload className="size-5 text-muted-foreground" />
            <span className="text-sm text-muted-foreground">
              Drag a screenshot here, or click to browse
            </span>
          </>
        )}
      </div>

      <div role="status" aria-live="polite" className="sr-only">
        {extracting ? "Reading text from your screenshot" : ""}
      </div>

      {extracting && <div className="mt-2 text-xs text-primary">Extracting text...</div>}

      {extractedText && !extracting && (
        <div className="mt-2 max-h-20 overflow-y-auto rounded-lg border border-border bg-muted/50 p-2.5 font-mono text-xs text-muted-foreground">
          {extractedText}
        </div>
      )}
    </div>
  );
}

export default ScreenshotUpload;