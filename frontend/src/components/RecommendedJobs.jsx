import { useEffect, useState } from "react";
import api from "../services/api";
import JobCard from "./JobCard";

function RecommendedJobs({ resumeId, limit = 5, hideHeading = false }) {
  const [loading, setLoading] = useState(true);
  const [recommended, setRecommended] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    const loadRecommendations = async () => {
      try {
        const [jobsRes, appsRes] = await Promise.all([
          api.get("/api/jobs/"),
          api.get("/api/applications/my"),
        ]);

        const allJobs = jobsRes.data.jobs;
        const appliedJobIds = new Set(
          appsRes.data.applications.map((a) => a.job_id)
        );

        const candidateJobs = allJobs.filter(
          (job) => !appliedJobIds.has(job.job_id)
        );

        const scored = await Promise.all(
          candidateJobs.map(async (job) => {
            try {
              const res = await api.post("/api/match/analyze", {
                resume_id: resumeId,
                job_id: job.job_id,
                dry_run: true,
              });
              return { job, match: res.data };
            } catch {
              return null;
            }
          })
        );

        const ranked = scored
          .filter(Boolean)
          .sort((a, b) => b.match.overall_score - a.match.overall_score)
          .slice(0, limit);

        setRecommended(ranked);
      } catch {
        setError("Failed to load recommended jobs.");
      } finally {
        setLoading(false);
      }
    };

    if (resumeId) loadRecommendations();
  }, [resumeId, limit]);

  if (loading) return <p>Finding your best matches...</p>;
  if (error) return <p style={{ color: "red" }}>{error}</p>;
  if (recommended.length === 0) return <p>No new job recommendations right now.</p>;

  return (
    <div className="recommended-jobs">
      {!hideHeading && <h2>Recommended Jobs</h2>}
      <div className="job-grid">
        {recommended.map(({ job, match }) => (
          <JobCard key={job.job_id} job={job} matchData={match} />
        ))}
      </div>
    </div>
  );
}

export default RecommendedJobs;