 import { Link } from "react-router-dom";

function JobCard({ job, matchData }) {
  return (
    <div className="job-card">
      <div className="job-card-header">
        <h3>{job.title}</h3>
        {job.experience_req && <span className="job-exp-badge">{job.experience_req}</span>}
      </div>

      {job.required_skills && (
        <p className="job-required-skills">{job.required_skills}</p>
      )}

      {matchData && (
        <div className="job-match-info">
          <span className="job-match-score">{matchData.overall_score}% match</span>
          {matchData.missing_skills && matchData.missing_skills.length > 0 && (
            <p className="job-missing-skills">
              Missing: {matchData.missing_skills.join(", ")}
            </p>
          )}
        </div>
      )}

      <Link to={`/browse-jobs/${job.job_id}`} className="job-card-link">
        View Details →
      </Link>
    </div>
  );
}

export default JobCard;