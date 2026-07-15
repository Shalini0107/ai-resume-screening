import { useState, useEffect } from "react";
import api from "../services/api";

function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [withdrawingId, setWithdrawingId] = useState(null);

  const fetchApplications = async () => {
    try {
      const response = await api.get("/api/applications/my");
      setApplications(response.data.applications);
    } catch (err) {
      setError("Failed to load your applications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchApplications();
  }, []);

  const handleWithdraw = async (applicationId) => {
    const confirmed = window.confirm(
      "Are you sure you want to withdraw this application? This cannot be undone."
    );
    if (!confirmed) return;

    setWithdrawingId(applicationId);
    try {
      await api.delete(`/api/applications/${applicationId}`);
      setApplications((prev) =>
        prev.filter((app) => app.application_id !== applicationId)
      );
    } catch (err) {
      const message =
        err.response?.data?.detail || "Failed to withdraw application.";
      alert(message);
    } finally {
      setWithdrawingId(null);
    }
  };

  if (loading) return <p>Loading your applications...</p>;
  if (error) return <p style={{ color: "var(--color-danger)" }}>{error}</p>;

  return (
    <div>
      <h2>Applications</h2>
      <p className="recruiter-dashboard-subtitle">
        Jobs you've applied to and their current status.
      </p>

      {applications.length === 0 ? (
        <p>You haven't applied to any jobs yet. Check Recommended Jobs to get started.</p>
      ) : (
        <table className="ranking-table">
          <thead>
            <tr>
              <th>Job</th>
              <th>Match Score</th>
              <th>Status</th>
              <th>Applied</th>
              <th>Action</th>
            </tr>
          </thead>
          <tbody>
            {applications.map((app) => (
              <tr key={app.application_id}>
                <td>{app.job_title}</td>
                <td>
                  <span className="ranking-overall-score">{app.overall_score}%</span>
                </td>
                <td>
                  <span className={`ranking-status ranking-status--${app.status}`}>
                    {app.status}
                  </span>
                </td>
                <td>{new Date(app.applied_at).toLocaleDateString()}</td>
                <td>
                  {app.status === "pending" ? (
                    <button
                      className="btn btn-secondary"
                      onClick={() => handleWithdraw(app.application_id)}
                      disabled={withdrawingId === app.application_id}
                    >
                      {withdrawingId === app.application_id ? "Withdrawing..." : "Withdraw"}
                    </button>
                  ) : (
                    <span style={{ color: "var(--color-text-muted)" }}>—</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Applications;