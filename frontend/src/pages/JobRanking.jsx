import { useState, useEffect } from "react";
import api from "../services/api";
import CandidateRankingTable from "../components/CandidateRankingTable";

function JobRanking() {
  const [jobs, setJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [jobsError, setJobsError] = useState("");

  const [selectedJobId, setSelectedJobId] = useState("");
  const [ranking, setRanking] = useState(null);
  const [rankingLoading, setRankingLoading] = useState(false);
  const [rankingError, setRankingError] = useState("");

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await api.get("/api/jobs/");
        setJobs(response.data.jobs);
      } catch (err) {
        setJobsError("Failed to load your job postings.");
      } finally {
        setJobsLoading(false);
      }
    };
    fetchJobs();
  }, []);

  useEffect(() => {
    if (!selectedJobId) {
      setRanking(null);
      return;
    }

    const fetchRanking = async () => {
      setRankingLoading(true);
      setRankingError("");
      try {
        const response = await api.get(`/api/match/ranking/${selectedJobId}`);
        setRanking(response.data);
      } catch (err) {
        setRanking(null);
        const detail = err.response && err.response.data && err.response.data.detail;
        setRankingError(detail || "Failed to load ranking for this job.");
      } finally {
        setRankingLoading(false);
      }
    };

    fetchRanking();
  }, [selectedJobId]);

  return (
    <div>
      <h2>AI Match Results</h2>
      <p className="recruiter-dashboard-subtitle">
        View candidates ranked by match score for any of your job postings.
      </p>

      {jobsLoading ? (
        <p>Loading your jobs...</p>
      ) : jobsError ? (
        <p style={{ color: "var(--color-danger)" }}>{jobsError}</p>
      ) : jobs.length === 0 ? (
        <p>You haven't posted any jobs yet.</p>
      ) : (
        <div className="form-group ranking-job-select">
          <label htmlFor="ranking-job">Select a job</label>
          <select
            id="ranking-job"
            value={selectedJobId}
            onChange={(e) => setSelectedJobId(e.target.value)}
          >
            <option value="">-- Choose a job --</option>
            {jobs.map((job) => (
              <option key={job.job_id} value={job.job_id}>
                {job.title}
              </option>
            ))}
          </select>
        </div>
      )}

      {rankingLoading && <p>Loading ranking...</p>}
      {rankingError && <p style={{ color: "var(--color-danger)" }}>{rankingError}</p>}

      {ranking && !rankingLoading && (
        <div className="ranking-results">
          <h3>{ranking.job_title}</h3>
          <p className="recruiter-dashboard-subtitle">
            Total Applicants: {ranking.total_applicants}
          </p>
          <CandidateRankingTable
            rankings={ranking.rankings}
            onStatusChange={(applicationId, newStatus) => {
              setRanking((prev) => ({
                ...prev,
                rankings: prev.rankings.map((c) =>
                  c.application_id === applicationId ? { ...c, status: newStatus } : c
                ),
              }));
            }}
          />
        </div>
      )}
    </div>
  );
}

export default JobRanking;