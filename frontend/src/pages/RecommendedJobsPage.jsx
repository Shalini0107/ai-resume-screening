import { useEffect, useState } from "react";
import RecommendedJobs from "../components/RecommendedJobs";
import api from "../services/api";

function RecommendedJobsPage() {
  const [loading, setLoading] = useState(true);
  const [resume, setResume] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchResume = async () => {
      try {
        const response = await api.get("/api/resume/my");
        setResume(response.data);
        setError("");
      } catch (err) {
        if (
          err.response &&
          err.response.status === 404 &&
          err.response.data.detail === "No resume uploaded yet"
        ) {
          setResume(null);
        } else {
          setError("Failed to load your resume.");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchResume();
  }, []);

  if (loading) {
    return <h2>Loading...</h2>;
  }

  if (error) {
    return <h2>{error}</h2>;
  }

  if (!resume) {
    return (
      <div>
        <h1>Recommended Jobs</h1>
        <p>Upload your resume first to see personalized job recommendations.</p>
      </div>
    );
  }

  return (
    <div>
      <h1>Recommended Jobs</h1>
      <p className="upload-page-subtitle">
        Jobs ranked by how well they match your resume.
      </p>
      <RecommendedJobs resumeId={resume.resume_id} hideHeading />
    </div>
  );
}

export default RecommendedJobsPage;
