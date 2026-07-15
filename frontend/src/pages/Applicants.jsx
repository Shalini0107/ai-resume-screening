import { useState, useEffect } from "react";
import { Check, X, RotateCcw } from "lucide-react";
import api from "../services/api";

function Applicants() {
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [updateError, setUpdateError] = useState("");

  useEffect(() => {
    const fetchApplicants = async () => {
      try {
        const response = await api.get("/api/applications/recruiter");
        setApplicants(response.data.applicants);
      } catch (err) {
        setError("Failed to load applicants.");
      } finally {
        setLoading(false);
      }
    };
    fetchApplicants();
  }, []);

  const handleStatusChange = async (applicationId, newStatus) => {
    setUpdateError("");
    setUpdatingId(applicationId);

    try {
      await api.patch(`/api/applications/${applicationId}/status`, {
        status: newStatus,
      });
      setApplicants((prev) =>
        prev.map((a) =>
          a.application_id === applicationId ? { ...a, status: newStatus } : a
        )
      );
    } catch (err) {
      const detail = err.response && err.response.data && err.response.data.detail;
      setUpdateError(detail || "Failed to update status.");
    } finally {
      setUpdatingId(null);
    }
  };

  if (loading) return <p>Loading applicants...</p>;
  if (error) return <p style={{ color: "var(--color-danger)" }}>{error}</p>;

  return (
    <div>
      <h2>Applicants</h2>
      <p className="recruiter-dashboard-subtitle">
        Every candidate who has applied across all of your job postings, best match first.
      </p>

      {updateError && <p style={{ color: "var(--color-danger)" }}>{updateError}</p>}

      {applicants.length === 0 ? (
        <p>No applicants yet across any of your jobs.</p>
      ) : (
        <table className="ranking-table">
          <thead>
            <tr>
              <th>Candidate</th>
              <th>Email</th>
              <th>Job</th>
              <th>Overall Score</th>
              <th>Skills</th>
              <th>Experience</th>
              <th>Education</th>
              <th>Status</th>
              <th>Applied</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {applicants.map((applicant) => (
              <tr key={applicant.application_id}>
                <td>{applicant.candidate_name}</td>
                <td>{applicant.candidate_email}</td>
                <td>{applicant.job_title}</td>
                <td>
                  <span className="ranking-overall-score">{applicant.overall_score}%</span>
                </td>
                <td>{applicant.skills_score}%</td>
                <td>{applicant.experience_score}%</td>
                <td>{applicant.education_score}%</td>
                <td>
                  <span className={`ranking-status ranking-status--${applicant.status}`}>
                    {applicant.status}
                  </span>
                </td>
                <td>{new Date(applicant.applied_at).toLocaleDateString()}</td>
                <td>
                  <div className="applicant-actions">
                    <button
                      type="button"
                      className="btn btn-icon btn-icon-success"
                      onClick={() => handleStatusChange(applicant.application_id, "shortlisted")}
                      disabled={updatingId === applicant.application_id || applicant.status === "shortlisted"}
                      aria-label={`Shortlist ${applicant.candidate_name}`}
                      title="Shortlist"
                    >
                      <Check size={14} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-icon btn-icon-danger"
                      onClick={() => handleStatusChange(applicant.application_id, "rejected")}
                      disabled={updatingId === applicant.application_id || applicant.status === "rejected"}
                      aria-label={`Reject ${applicant.candidate_name}`}
                      title="Reject"
                    >
                      <X size={14} />
                    </button>
                    {applicant.status !== "pending" && (
                      <button
                        type="button"
                        className="btn btn-icon"
                        onClick={() => handleStatusChange(applicant.application_id, "pending")}
                        disabled={updatingId === applicant.application_id}
                        aria-label={`Reset ${applicant.candidate_name} to pending`}
                        title="Reset to pending"
                      >
                        <RotateCcw size={14} />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default Applicants;