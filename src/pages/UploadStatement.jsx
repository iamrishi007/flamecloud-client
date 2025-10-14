// src/components/UploadStatement.jsx
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../api/axios";
import "../styles/auth.css";
import Loading from "./Loading";

export default function UploadStatement() {
  const navigate = useNavigate();
  const [file, setFile] = useState(null);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  // --- handle file selection ---
  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    const allowedTypes = ["pdf", "csv", "txt"];
    const fileExt = selectedFile.name.split(".").pop().toLowerCase();

    if (!allowedTypes.includes(fileExt)) {
      setMessage("Invalid file type. Please upload a PDF, CSV, or TXT file.");
      setFile(null);
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setMessage("File too large. Maximum size is 5MB.");
      setFile(null);
      return;
    }

    setFile(selectedFile);
    setMessage("");
  };

  // --- handle upload submission ---
  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return setMessage("Please select a valid file before uploading.");

    setLoading(true);
    setMessage("");

    const fd = new FormData();
    fd.append("statement", file);

    try {
      const res = await API.post("/transactions/upload-statement", fd, {
        headers: { "Content-Type": "multipart/form-data" },
        
      });
      console.log(res);

      // ✅ success feedback + redirect
      setMessage("✅ Upload successful! Redirecting to dashboard...");
      setTimeout(() => navigate("/dashboard"), 1000);
    } catch (err) {
      console.error("Upload error:", err);
      const msg = err?.response?.data?.message || "❌ Upload failed. Try again.";
      setMessage(msg);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading message="Uploading..." />;

  return (
    <div className="upload-container">
      <h2>Upload Bank Statement</h2>

      <form onSubmit={handleUpload} className="upload-form">
        <input
          type="file"
          accept=".pdf,.csv,.txt"
          onChange={handleFileChange}
        />

        {file && (
          <p style={{ fontSize: "0.9rem", color: "var(--color-secondary)" }}>
            Selected: <strong>{file.name}</strong> ({(file.size / 1024).toFixed(1)} KB)
          </p>
        )}

        <button type="submit" className="btn btn-primary" disabled={!file}>
          {loading ? "Uploading..." : "Upload"}
        </button>
      </form>

      {message && (
        <p
          className="message"
          style={{
            color: message.includes("✅") ? "green" : "red",
            marginTop: "1rem",
          }}
        >
          {message}
        </p>
      )}
    </div>
  );
}
