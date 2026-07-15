 import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import api from "../services/api";

function JobDetails() {
  const { jobId } = useParams();
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [resumeId, setResumeId] = useState(null);
  const [hasResume, setHasResume] = useState(true);
  const [existingApplication, setExistingApplication] = useState(null);

  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState("");

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const response = await api.get(`/api/jobs/${jobId}`);
        setJob(response.data);
      } catch (err) {
        if (err.response && err.response.status === 404) {
          setError("Job not found.");
        } else {
          setError("Failed to load job details.");
        }
      } finally {
        setLoading(false);
      }
    };

    const fetchResume = async () => {
      try {
        const response = await api.get("/api/resume/my");
        setResumeId(response.data.resume_id);
      } catch (err) {
        setHasResume(false);
      }
    };

    const fetchExistingApplication = async () => {
      try {
        const response = await api.get("/api/applications/my");
        const match = response.data.applications.find(
          (app) => String(app.job_id) === String(jobId)
        );
        if (match) setExistingApplication(match);
      } catch (err) {
        // non-fatal — Apply button will just not know about a prior application
      }
    };

    fetchJob();
    fetchResume();
    fetchExistingApplication();
  }, [jobId]);

  const handleApply = async () => {
    setApplying(true);
    setApplyError("");

    try {
      const response = await api.post("/api/match/analyze", {
        resume_id: resumeId,
        job_id: Number(jobId),
        dry_run: false,
      });
      setExistingApplication({
        application_id: response.data.application_id,
        overall_score: response.data.overall_score,
        status: "pending",
      });
    } catch (err) {
      const detail = err.response && err.response.data && err.response.data.detail;
      setApplyError(detail || "Failed to submit your application. Please try again.");
    } finally {
      setApplying(false);
    }
  };

  if (loading) return <h2>Loading...</h2>;
  if (error) return <h2>{error}</h2>;

  return (
    <div>
      <Link to="/browse-jobs" className="back-link">← Back to Browse Jobs</Link>
      <h1>{job.title}</h1>
      {job.experience_req && <p className="job-exp-badge">{job.experience_req}</p>}

      {job.required_skills && (
        <p className="job-required-skills">{job.required_skills}</p>
      )}

      <p className="job-description">{job.description}</p>

      <div className="job-apply-section">
        {existingApplication ? (
          <div className="job-apply-status">
            <span className="ranking-status ranking-status--applied">
              ✓ Applied — Match Score: {existingApplication.overall_score}%
            </span>
          </div>
        ) : !hasResume ? (
          <p>
            You need to upload a resume before applying.{" "}
            <Link to="/upload-resume">Upload one now</Link>.
          </p>
        ) : (
          <button
            type="button"
            className="btn btn-primary"
            onClick={handleApply}
            disabled={applying}
          >
            {applying ? "Applying..." : "Apply Now"}
          </button>
        )}

        {applyError && <p style={{ color: "var(--color-danger)" }}>{applyError}</p>}
      </div>
    </div>
  );
}

export default JobDetails;