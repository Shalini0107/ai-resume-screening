import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Sparkles } from "lucide-react";
import RecommendedJobs from "../components/RecommendedJobs";
import api from "../services/api";

function CandidateDashboard() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [resume, setResume] = useState(null);
  const [error, setError] = useState("");

  const [totalApplications, setTotalApplications] = useState(0);
  const [averageScore, setAverageScore] = useState(null);
  const [shortlistedCount, setShortlistedCount] = useState(0);
  const [jobsAvailable, setJobsAvailable] = useState(0);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [resumeRes, appsRes, jobsRes] = await Promise.all([
          api.get("/api/resume/my").catch((err) => {
            if (
              err.response &&
              err.response.status === 404 &&
              err.response.data.detail === "No resume uploaded yet"
            ) {
              return { data: null };
            }
            throw err;
          }),
          api.get("/api/applications/my"),
          api.get("/api/jobs/?limit=1"),
        ]);

        setResume(resumeRes.data);

        const applications = appsRes.data.applications;
        setTotalApplications(appsRes.data.total);
        setShortlistedCount(
          applications.filter((a) => a.status === "shortlisted").length
        );
        if (applications.length > 0) {
          const sum = applications.reduce((acc, a) => acc + a.overall_score, 0);
          setAverageScore((sum / applications.length).toFixed(1));
        }

        setJobsAvailable(jobsRes.data.total);
        setError("");
      } catch {
        setError("Failed to load dashboard overview.");
      } finally {
        setLoading(false);
      }
    };

    fetchDashboard();
  }, []);

  if (loading) return <p>Loading your dashboard...</p>;
  if (error) return <p style={{ color: "var(--color-danger)" }}>{error}</p>;

  const formattedDate = resume
    ? new Date(resume.upload_date).toLocaleDateString("en-IN", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

  return (
    <div>
      <div className="recruiter-dashboard-header">
        <div>
          <h2>Candidate Dashboard</h2>
          <p className="recruiter-dashboard-subtitle">
            An overview of your applications and matches.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => navigate("/browse-jobs")}
        >
          <Search size={16} />
          Browse Jobs
        </button>
      </div>

      <div className="overview-stats-grid">
        <div className="overview-stat-card">
          <span className="overview-stat-value">{totalApplications}</span>
          <span className="overview-stat-label">Applications Sent</span>
        </div>
        <div className="overview-stat-card">
          <span className="overview-stat-value">
            {averageScore !== null ? `${averageScore}%` : "—"}
          </span>
          <span className="overview-stat-label">Average Match Score</span>
        </div>
        <div className="overview-stat-card">
          <span className="overview-stat-value">{shortlistedCount}</span>
          <span className="overview-stat-label">Shortlisted</span>
        </div>
        <div className="overview-stat-card">
          <span className="overview-stat-value">{jobsAvailable}</span>
          <span className="overview-stat-label">Jobs Available</span>
        </div>
      </div>

      {resume ? (
        <div className="resume-card">
          <h2>Your resume</h2>
          <p><strong>File:</strong> {resume.original_name}</p>
          <p><strong>Uploaded:</strong> {formattedDate}</p>
          <p><strong>Preview:</strong> <span className="resume-preview-text">{resume.text_preview}</span></p>
        </div>
      ) : (
        <div className="resume-card">
          <h2>Your resume</h2>
          <p>
            You haven't uploaded a resume yet.{" "}
            <button
              type="button"
              className="link-button"
              onClick={() => navigate("/upload-resume")}
            >
              Upload one now
            </button>
            .
          </p>
        </div>
      )}

      {resume && (
        <>
          <h3 className="overview-section-title">Recommended for you</h3>
          <RecommendedJobs resumeId={resume.resume_id} limit={2} hideHeading />

          <button
            type="button"
            className="btn btn-secondary"
            style={{ marginTop: "16px" }}
            onClick={() => navigate("/recommended-jobs")}
          >
            <Sparkles size={16} />
            View All Recommended Jobs
          </button>
        </>
      )}
    </div>
  );
}

export default CandidateDashboard;
