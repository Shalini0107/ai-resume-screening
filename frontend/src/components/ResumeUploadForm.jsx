import { useState, useRef } from "react";
import api from "../services/api";

function ResumeUploadForm({ onUploadSuccess }) {
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState("idle"); // idle | uploading | success | error
  const [errorMessage, setErrorMessage] = useState("");
  const fileInputRef = useRef(null);

  const handleFileChange = (e) => {
    const selected = e.target.files[0];
    setFile(selected || null);
    setStatus("idle");
    setErrorMessage("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      setErrorMessage("Please choose a file first.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    setStatus("uploading");
    setErrorMessage("");

    try {
      const response = await api.post("/api/resume/upload", formData, {
        headers: { "Content-Type": undefined },
      });

      setStatus("success");
      setFile(null);
      if (fileInputRef.current) fileInputRef.current.value = "";

      if (onUploadSuccess) {
        onUploadSuccess(response.data);
      }
    } catch (err) {
      setStatus("error");
      const detail = err.response && err.response.data && err.response.data.detail;
      setErrorMessage(detail || "Upload failed. Please try again.");
    }
  };

  return (
    <form className="resume-upload-form" onSubmit={handleSubmit}>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        disabled={status === "uploading"}
      />

      <button type="submit" disabled={!file || status === "uploading"}>
        {status === "uploading" ? "Uploading..." : "Upload Resume"}
      </button>

      {status === "success" && (
        <p className="upload-status upload-status--success">
          Resume uploaded successfully.
        </p>
      )}

      {status === "error" && (
        <p className="upload-status upload-status--error">{errorMessage}</p>
      )}
    </form>
  );
}

export default ResumeUploadForm;