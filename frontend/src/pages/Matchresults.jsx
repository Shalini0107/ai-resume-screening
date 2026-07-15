import { useState, useEffect } from "react";
import api from "../services/api";

function MatchResults() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        const response = await api.get("/api/applications/my");
        const sorted = [...response.data.applications].sort(
          (a, b) => b.overall_score - a.overall_score
        );
        setApplications(sorted);
      } catch (err) {
        setError("Failed to load your match results.");
      } finally {
        setLoading(false);
      }
    };
    fetchApplications();
  }, []);

  if (loading) return <p>Loading your match results...</p>;
  if (error) return <p style={{ color: "var(--color-danger)" }}>{error}</p>;

  return (
    <div>
      <h2>Match Results</h2>
      <p className="recruiter-dashboard-subtitle">
        Your AI match score for each job you've applied to, best match first.
      </p>

      {applications.length === 0 ? (
        <p>No match scores yet — apply to a job from Browse Jobs or Recommended Jobs.</p>
      ) : (
        <div className="match-results-grid">
          {applications.map((app) => (
            <div key={app.application_id} className="match-results-card">
              <h3>{app.job_title}</h3>
              <div className="match-results-score">{app.overall_score}%</div>
              <span className={`ranking-status ranking-status--${app.status}`}>
                {app.status}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default MatchResults;