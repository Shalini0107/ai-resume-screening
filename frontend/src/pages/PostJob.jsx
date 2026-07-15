import { useNavigate } from "react-router-dom";
import JobForm from "../components/JobForm";

function PostJob() {
  const navigate = useNavigate();

  return (
    <div>
      <h2>Post a New Job</h2>
      <p className="recruiter-dashboard-subtitle">
        Fill in the details below to publish a new job posting.
      </p>

      <div className="post-job-card">
        <JobForm
          mode="create"
          initialData={null}
          onSuccess={() => navigate("/manage-jobs")}
          onCancel={() => navigate("/recruiter-dashboard")}
        />
      </div>
    </div>
  );
}

export default PostJob;