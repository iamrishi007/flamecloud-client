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

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return setMessage("Please select a file");
    setLoading(true);
    const fd = new FormData();
    fd.append("statement", file);
    try {
      const res = await API.post("/transactions/upload-statement", fd, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      // server returns summary + transactions; navigate to dashboard
      navigate("/dashboard");
    } catch (err) {
      setMessage(err?.response?.data?.message || "Upload failed");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <Loading message="Uploading..." />;

  return (
    <div className="upload-container">
      <h2>Upload Bank Statement</h2>
      <form onSubmit={handleUpload}>
        <input type="file" accept=".pdf,.csv,.txt" onChange={(e)=>setFile(e.target.files[0])} />
        <button type="submit" className="btn btn-primary">Upload</button>
      </form>
      {message && <p className="message">{message}</p>}
    </div>
  );
}
