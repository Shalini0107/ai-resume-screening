import { useEffect, useState } from "react";
import api from "../services/api";
import ResumeUploadForm from "../components/ResumeUploadForm";

function MyResume() {
  const [resume, setResume] = useState(null);
  const [status, setStatus] = useState("loading"); // loading | found | none | error
  const [showReplace, setShowReplace] = useState(false);

  const fetchResume = async () => {
    setStatus("loading");
    try {
      const response = await api.get("/api/resume/my");
      setResume(response.data);
      setStatus("found");
    } catch (err) {
      if (err.response && err.response.status === 404) {
        setStatus("none");
      } else {
        setStatus("error");
      }
    }
  };

  useEffect(() => {
    fetchResume();
  }, []);

  const handleReplaceSuccess = () => {
    setShowReplace(false);
    fetchResume();
  };

  if (status === "loading") {
    return <p>Loading your resume...</p>;
  }

  return (
    <div>
      <h1>My Resume</h1>

      {status === "error" && (
        <p className="upload-status upload-status--error">
          Couldn't load your resume. Please try again.
        </p>
      )}

      {status === "none" && (
        <>
          <p className="upload-page-subtitle">
            You haven't uploaded a resume yet. Upload one to start applying to jobs.
          </p>
          <ResumeUploadForm onUploadSuccess={fetchResume} />
        </>
      )}

      {status === "found" && resume && (
        <div className="profile-card">
          <div className="profile-card-row">
            <span className="profile-card-label">File name</span>
            <span className="profile-card-value">{resume.original_name}</span>
          </div>
          <div className="profile-card-row">
            <span className="profile-card-label">Uploaded on</span>
            <span className="profile-card-value">
              {new Date(resume.upload_date).toLocaleDateString(undefined, {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          </div>
          {resume.text_preview && (
            <div className="profile-card-row profile-card-row--block">
              <span className="profile-card-label">Extracted text preview</span>
              <p className="resume-preview-text">{resume.text_preview}</p>
            </div>
          )}

          <button
            type="button"
            className="secondary-btn"
            onClick={() => setShowReplace((prev) => !prev)}
          >
            {showReplace ? "Cancel" : "Replace Resume"}
          </button>

          {showReplace && (
            <div className="replace-resume-form">
              <ResumeUploadForm onUploadSuccess={handleReplaceSuccess} />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default MyResume;
