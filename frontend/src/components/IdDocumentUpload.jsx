import { useState, useRef } from "react";
import axios from "axios";
import { Upload } from "lucide-react";
import { useToast } from "../context/ToastContext";
import { API_BASE_URL } from "../lib/api";

function IdDocumentUpload({ onUploaded }) {
  const { error: toastError } = useToast();
  const [busy, setBusy] = useState(false);
  const [fileName, setFileName] = useState("");
  const inputRef = useRef(null);

  const processFile = async (file) => {
    if (!file) return;
    setFileName(file.name);
    setBusy(true);
    const form = new FormData();
    form.append("file", file);
    const token = localStorage.getItem("safesend_token");
    try {
      const { data } = await axios.post(`${API_BASE_URL}/verification/id-document`, form, {
        headers: {
          Authorization: token ? `Bearer ${token}` : "",
        },
        timeout: 45000,
      });
      onUploaded({ url: data.image_url, publicId: data.public_id });
    } catch (err) {
      console.error(err);
      toastError("Couldn't upload that photo. Try another image.");
      onUploaded({ url: "", publicId: "" });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div>
      <div
        role="button"
        tabIndex={0}
        aria-label="Upload a photo of the national ID"
        aria-busy={busy}
        onClick={() => inputRef.current?.click()}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          processFile(e.dataTransfer.files[0]);
        }}
        className="flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed border-border bg-muted/40 px-4 py-6 text-center hover:border-primary/40"
      >
        <Upload className="size-5 text-muted-foreground" />
        <p className="mt-2 text-sm text-foreground">
          {busy ? "Uploading…" : "Photo of the national ID"}
        </p>
        {fileName && <p className="mt-1 text-xs text-muted-foreground">{fileName}</p>}
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => processFile(e.target.files?.[0])}
      />
    </div>
  );
}

export default IdDocumentUpload;
