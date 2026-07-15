import { useState } from "react";
import api from "../services/api";

function JobForm({ mode, initialData, onSuccess, onCancel }) {
  const [title, setTitle] = useState(initialData?.title || "");
  const [description, setDescription] = useState(initialData?.description || "");
  const [requiredSkills, setRequiredSkills] = useState(initialData?.required_skills || "");
  const [experienceReq, setExperienceReq] = useState(initialData?.experience_req || "");

  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");

  const validate = () => {
    const nextErrors = {};

    if (!title.trim()) {
      nextErrors.title = "Title is required.";
    }

    if (!description.trim()) {
      nextErrors.description = "Description is required.";
    } else if (description.trim().length < 20) {
      nextErrors.description = "Description must be at least 20 characters.";
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError("");

    if (!validate()) return;

    const body = {
      title: title.trim(),
      description: description.trim(),
      required_skills: requiredSkills.trim() || null,
      experience_req: experienceReq.trim() || null,
    };

    setSubmitting(true);

    try {
      if (mode === "create") {
        await api.post("/api/jobs/", body);
      } else {
        await api.put(`/api/jobs/${initialData.job_id}`, body);
      }
      onSuccess();
    } catch (err) {
      const detail = err.response && err.response.data && err.response.data.detail;
      setSubmitError(detail || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="job-form" onSubmit={handleSubmit}>
      <div className="form-group">
        <label htmlFor="job-title">Title</label>
        <input
          id="job-title"
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          disabled={submitting}
        />
        {errors.title && <p className="form-error">{errors.title}</p>}
      </div>

      <div className="form-group">
        <label htmlFor="job-description">Description</label>
        <textarea
          id="job-description"
          rows={5}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          disabled={submitting}
        />
        {errors.description && <p className="form-error">{errors.description}</p>}
      </div>

      <div className="form-group">
        <label htmlFor="job-skills">Required Skills</label>
        <input
          id="job-skills"
          type="text"
          value={requiredSkills}
          onChange={(e) => setRequiredSkills(e.target.value)}
          disabled={submitting}
          placeholder="e.g. Python, React, MySQL"
        />
      </div>

      <div className="form-group">
        <label htmlFor="job-experience">Experience Required</label>
        <input
          id="job-experience"
          type="text"
          value={experienceReq}
          onChange={(e) => setExperienceReq(e.target.value)}
          disabled={submitting}
          placeholder="e.g. 2-4 years"
        />
      </div>

      {submitError && <p className="form-error form-error--submit">{submitError}</p>}

      <div className="job-form-actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={submitting}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting
            ? mode === "create"
              ? "Posting..."
              : "Saving..."
            : mode === "create"
              ? "Post Job"
              : "Save Changes"}
        </button>
      </div>
    </form>
  );
}

export default JobForm;
