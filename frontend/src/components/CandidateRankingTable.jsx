import { useState } from "react";
import { Check, X, RotateCcw } from "lucide-react";
import api from "../services/api";

function CandidateRankingTable({ rankings, onStatusChange }) {
  const [updatingId, setUpdatingId] = useState(null);
  const [updateError, setUpdateError] = useState("");

  if (!rankings || rankings.length === 0) {
    return <p>No applicants yet for this job.</p>;
  }

  const handleStatusChange = async (applicationId, newStatus) => {
    setUpdateError("");
    setUpdatingId(applicationId);

    try {
      await api.patch(`/api/applications/${applicationId}/status`, {
        status: newStatus,
      });
      if (onStatusChange) onStatusChange(applicationId, newStatus);
    } catch (err) {
      const detail = err.response && err.response.data && err.response.data.detail;
      setUpdateError(detail || "Failed to update status.");
    } finally {
      setUpdatingId(null);
    }
  };

  return (
    <div>
      {updateError && <p style={{ color: "var(--color-danger)" }}>{updateError}</p>}
      <table className="ranking-table">
        <thead>
          <tr>
            <th>Rank</th>
            <th>Candidate</th>
            <th>Email</th>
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
          {rankings.map((candidate) => (
            <tr key={candidate.application_id}>
              <td>#{candidate.rank}</td>
              <td>{candidate.candidate_name}</td>
              <td>{candidate.candidate_email}</td>
              <td>
                <span className="ranking-overall-score">{candidate.overall_score}%</span>
              </td>
              <td>{candidate.skills_score}%</td>
              <td>{candidate.experience_score}%</td>
              <td>{candidate.education_score}%</td>
              <td>
                <span className={`ranking-status ranking-status--${candidate.status}`}>
                  {candidate.status}
                </span>
              </td>
              <td>{new Date(candidate.applied_at).toLocaleDateString()}</td>
              <td>
                <div className="applicant-actions">
                  <button
                    type="button"
                    className="btn btn-icon btn-icon-success"
                    onClick={() => handleStatusChange(candidate.application_id, "shortlisted")}
                    disabled={updatingId === candidate.application_id || candidate.status === "shortlisted"}
                    aria-label={`Shortlist ${candidate.candidate_name}`}
                    title="Shortlist"
                  >
                    <Check size={14} />
                  </button>
                  <button
                    type="button"
                    className="btn btn-icon btn-icon-danger"
                    onClick={() => handleStatusChange(candidate.application_id, "rejected")}
                    disabled={updatingId === candidate.application_id || candidate.status === "rejected"}
                    aria-label={`Reject ${candidate.candidate_name}`}
                    title="Reject"
                  >
                    <X size={14} />
                  </button>
                  {candidate.status !== "pending" && (
                    <button
                      type="button"
                      className="btn btn-icon"
                      onClick={() => handleStatusChange(candidate.application_id, "pending")}
                      disabled={updatingId === candidate.application_id}
                      aria-label={`Reset ${candidate.candidate_name} to pending`}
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
    </div>
  );
}

export default CandidateRankingTable;