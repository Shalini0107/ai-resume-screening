import { useState, useEffect } from "react";
import { PlusCircle, Pencil, Trash2 } from "lucide-react";
import api from "../services/api";
import JobForm from "../components/JobForm";

function RecruiterDashboard() {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [modalOpen, setModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState("create"); // create | edit
  const [editingJob, setEditingJob] = useState(null);

  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  const fetchJobs = async () => {
    try {
      setLoading(true);
      const response = await api.get("/api/jobs/");
      setJobs(response.data.jobs);
      setError("");
    } catch (err) {
      setError("Failed to load jobs");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, []);

  const openCreateModal = () => {
    setModalMode("create");
    setEditingJob(null);
    setModalOpen(true);
  };

  const openEditModal = (job) => {
    setModalMode("edit");
    setEditingJob(job);
    setModalOpen(true);
  };

  const closeModal = () => {
    setModalOpen(false);
    setEditingJob(null);
  };

  const handleFormSuccess = () => {
    closeModal();
    fetchJobs();
  };

  const handleDelete = async (job) => {
    const confirmed = window.confirm(
      `Delete "${job.title}"? This cannot be undone.`
    );
    if (!confirmed) return;

    setDeleteError("");
    setDeletingId(job.job_id);

    try {
      await api.delete(`/api/jobs/${job.job_id}`);
      setJobs((prev) => prev.filter((j) => j.job_id !== job.job_id));
    } catch (err) {
      const detail = err.response && err.response.data && err.response.data.detail;
      setDeleteError(detail || "Failed to delete job. Please try again.");
    } finally {
      setDeletingId(null);
    }
  };

  if (loading) return <p>Loading jobs...</p>;

  return (
    <div>
      <div className="recruiter-dashboard-header">
        <div>
          <h2>Recruiter Dashboard</h2>
          <p className="recruiter-dashboard-subtitle">
            Total Job Postings: {jobs.length}
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={openCreateModal}>
          <PlusCircle size={16} />
          Add Job
        </button>
      </div>

      {error && <p style={{ color: "var(--color-danger)" }}>{error}</p>}
      {deleteError && <p style={{ color: "var(--color-danger)" }}>{deleteError}</p>}

      {jobs.length === 0 ? (
        <p>No jobs posted yet.</p>
      ) : (
        <ul className="job-manage-list">
          {jobs.map((job) => (
            <li key={job.job_id} className="job-manage-item">
              <div>
                <strong>{job.title}</strong>
                {job.experience_req && (
                  <span className="job-exp-badge">{job.experience_req}</span>
                )}
              </div>
              <div className="job-manage-actions">
                <button
                  type="button"
                  className="btn btn-icon"
                  onClick={() => openEditModal(job)}
                  aria-label={`Edit ${job.title}`}
                >
                  <Pencil size={16} />
                </button>
                <button
                  type="button"
                  className="btn btn-icon btn-icon-danger"
                  onClick={() => handleDelete(job)}
                  disabled={deletingId === job.job_id}
                  aria-label={`Delete ${job.title}`}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {modalOpen && (
        <div className="modal-backdrop" onClick={closeModal}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3 className="modal-title">
              {modalMode === "create" ? "Post a New Job" : "Edit Job"}
            </h3>
            <JobForm
              mode={modalMode}
              initialData={editingJob}
              onSuccess={handleFormSuccess}
              onCancel={closeModal}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default RecruiterDashboard;