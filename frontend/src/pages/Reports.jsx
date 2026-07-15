import { useState, useEffect } from "react";
import { Download } from "lucide-react";
import api from "../services/api";
import CandidateRankingTable from "../components/CandidateRankingTable";

function Reports() {
  const [jobs, setJobs] = useState([]);
  const [jobsLoading, setJobsLoading] = useState(true);
  const [jobsError, setJobsError] = useState("");

  const [selectedJobId, setSelectedJobId] = useState("");
  const [analysis, setAnalysis] = useState(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState("");

  const [generating, setGenerating] = useState(false);
  const [generateError, setGenerateError] = useState("");
  const [reportHistory, setReportHistory] = useState([]);

  useEffect(() => {
    const fetchOwnJobs = async () => {
      try {
        const [meResponse, jobsResponse] = await Promise.all([
          api.get("/api/auth/me"),
          api.get("/api/jobs/?limit=100"),
        ]);
        const ownJobs = jobsResponse.data.jobs.filter(
          (job) => job.recruiter_id === meResponse.data.user_id
        );
        setJobs(ownJobs);
      } catch (err) {
        setJobsError("Failed to load your job postings.");
      } finally {
        setJobsLoading(false);
      }
    };
    fetchOwnJobs();
  }, []);

  useEffect(() => {
    if (!selectedJobId) {
      setAnalysis(null);
      return;
    }

    const fetchAnalysis = async () => {
      setAnalysisLoading(true);
      setAnalysisError("");
      try {
        const response = await api.get(`/api/match/ranking/${selectedJobId}`);
        setAnalysis(response.data);
      } catch (err) {
        setAnalysis(null);
        const detail = err.response && err.response.data && err.response.data.detail;
        setAnalysisError(detail || "Failed to load report analysis for this job.");
      } finally {
        setAnalysisLoading(false);
      }
    };
    fetchAnalysis();
  }, [selectedJobId]);

  const handleGenerate = async () => {
    if (!selectedJobId) return;

    setGenerating(true);
    setGenerateError("");

    try {
      const response = await api.get(`/api/reports/generate/${selectedJobId}`);
      setReportHistory((prev) => [response.data, ...prev]);
    } catch (err) {
      const detail = err.response && err.response.data && err.response.data.detail;
      setGenerateError(detail || "Failed to generate report.");
    } finally {
      setGenerating(false);
    }
  };

  const downloadUrl = (filePath) => `${api.defaults.baseURL}/${filePath}`;

  const averageScore =
    analysis && analysis.rankings.length > 0
      ? (
          analysis.rankings.reduce((acc, c) => acc + c.overall_score, 0) /
          analysis.rankings.length
        ).toFixed(1)
      : null;

  const topCandidate =
    analysis && analysis.rankings.length > 0 ? analysis.rankings[0] : null;

  return (
    <div>
      <h2>Reports</h2>
      <p className="recruiter-dashboard-subtitle">
        Full shortlist analysis for any of your job postings, with a downloadable CSV.
      </p>

      {jobsLoading ? (
        <p>Loading your jobs...</p>
      ) : jobsError ? (
        <p style={{ color: "var(--color-danger)" }}>{jobsError}</p>
      ) : jobs.length === 0 ? (
        <p>You haven't posted any jobs yet.</p>
      ) : (
        <div className="form-group ranking-job-select">
          <label htmlFor="report-job">Select a job</label>
          <select
            id="report-job"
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

      {analysisLoading && <p>Loading report analysis...</p>}
      {analysisError && <p style={{ color: "var(--color-danger)" }}>{analysisError}</p>}

      {analysis && !analysisLoading && (
        <div className="ranking-results">
          <div className="recruiter-dashboard-header">
            <div>
              <h3>{analysis.job_title} — Report Analysis</h3>
              <p className="recruiter-dashboard-subtitle">
                Total Applicants: {analysis.total_applicants}
              </p>
            </div>
            <button
              type="button"
              className="btn btn-primary"
              onClick={handleGenerate}
              disabled={generating || analysis.total_applicants === 0}
            >
              <Download size={16} />
              {generating ? "Generating..." : "Download Report (CSV)"}
            </button>
          </div>

          {analysis.total_applicants > 0 && (
            <div className="overview-stats-grid">
              <div className="overview-stat-card">
                <span className="overview-stat-value">{analysis.total_applicants}</span>
                <span className="overview-stat-label">Total Applicants</span>
              </div>
              <div className="overview-stat-card">
                <span className="overview-stat-value">{averageScore}%</span>
                <span className="overview-stat-label">Average Match Score</span>
              </div>
              <div className="overview-stat-card">
                <span className="overview-stat-value">{topCandidate.overall_score}%</span>
                <span className="overview-stat-label">
                  Top Candidate — {topCandidate.candidate_name}
                </span>
              </div>
            </div>
          )}

          {generateError && <p style={{ color: "var(--color-danger)" }}>{generateError}</p>}

          <CandidateRankingTable
            rankings={analysis.rankings}
            onStatusChange={(applicationId, newStatus) => {
              setAnalysis((prev) => ({
                ...prev,
                rankings: prev.rankings.map((c) =>
                  c.application_id === applicationId ? { ...c, status: newStatus } : c
                ),
              }));
            }}
          />
        </div>
      )}

      {reportHistory.length > 0 && (
        <div className="ranking-results">
          <h3>Downloaded Reports (this session)</h3>
          <table className="ranking-table">
            <thead>
              <tr>
                <th>Report ID</th>
                <th>Job</th>
                <th>Generated</th>
                <th>Download</th>
              </tr>
            </thead>
            <tbody>
              {reportHistory.map((report) => (
                <tr key={report.report_id}>
                  <td>#{report.report_id}</td>
                  <td>{report.job_title}</td>
                  <td>{new Date(report.generated_date).toLocaleString()}</td>
                  <td>
                    <a
                      href={downloadUrl(report.file_path)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-icon"
                      aria-label={`Download report for ${report.job_title}`}
                    >
                      <Download size={16} />
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Reports;