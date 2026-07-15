import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { PlusCircle, Briefcase } from "lucide-react";
import api from "../services/api";

function RecruiterOverview() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [totalJobs, setTotalJobs] = useState(0);
  const [totalApplicants, setTotalApplicants] = useState(0);
  const [averageScore, setAverageScore] = useState(null);
  const [recentJobs, setRecentJobs] = useState([]);

  useEffect(() => {
    const fetchOverview = async () => {
      try {
        const [meResponse, jobsResponse, applicantsResponse] = await Promise.all([
          api.get("/api/auth/me"),
          api.get("/api/jobs/?limit=100"),
          api.get("/api/applications/recruiter"),
        ]);

        const ownJobs = jobsResponse.data.jobs.filter(
          (job) => job.recruiter_id === meResponse.data.user_id
        );

        setTotalJobs(ownJobs.length);
        setTotalApplicants(applicantsResponse.data.total);

        if (applicantsResponse.data.applicants.length > 0) {
          const sum = applicantsResponse.data.applicants.reduce(
            (acc, a) => acc + a.overall_score,
            0
          );
          setAverageScore((sum / applicantsResponse.data.applicants.length).toFixed(1));
        }

        const sortedRecent = [...ownJobs]
          .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
          .slice(0, 5);
        setRecentJobs(sortedRecent);
      } catch (err) {
        setError("Failed to load dashboard overview.");
      } finally {
        setLoading(false);
      }
    };
    fetchOverview();
  }, []);

  if (loading) return <p>Loading your dashboard...</p>;
  if (error) return <p style={{ color: "var(--color-danger)" }}>{error}</p>;

  return (
    <div>
      <div className="recruiter-dashboard-header">
        <div>
          <h2>Recruiter Dashboard</h2>
          <p className="recruiter-dashboard-subtitle">
            An overview of your job postings and applicants.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => navigate("/post-job")}
        >
          <PlusCircle size={16} />
          Post a Job
        </button>
      </div>

      <div className="overview-stats-grid">
        <div className="overview-stat-card">
          <span className="overview-stat-value">{totalJobs}</span>
          <span className="overview-stat-label">Job Postings</span>
        </div>
        <div className="overview-stat-card">
          <span className="overview-stat-value">{totalApplicants}</span>
          <span className="overview-stat-label">Total Applicants</span>
        </div>
        <div className="overview-stat-card">
          <span className="overview-stat-value">
            {averageScore !== null ? `${averageScore}%` : "—"}
          </span>
          <span className="overview-stat-label">Average Match Score</span>
        </div>
      </div>

      <h3 className="overview-section-title">Recent Job Postings</h3>
      {recentJobs.length === 0 ? (
        <p>
          You haven't posted any jobs yet.{" "}
          <button
            type="button"
            className="link-button"
            onClick={() => navigate("/post-job")}
          >
            Post your first one
          </button>
          .
        </p>
      ) : (
        <ul className="job-manage-list">
          {recentJobs.map((job) => (
            <li key={job.job_id} className="job-manage-item">
              <div>
                <strong>{job.title}</strong>
                {job.experience_req && (
                  <span className="job-exp-badge">{job.experience_req}</span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        className="btn btn-secondary"
        style={{ marginTop: "16px" }}
        onClick={() => navigate("/manage-jobs")}
      >
        <Briefcase size={16} />
        View All Jobs
      </button>
    </div>
  );
}

export default RecruiterOverview;