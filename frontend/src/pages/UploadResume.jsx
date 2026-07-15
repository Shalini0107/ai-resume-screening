import { useNavigate } from "react-router-dom";
import ResumeUploadForm from "../components/ResumeUploadForm";

function UploadResume() {
  const navigate = useNavigate();

  const handleUploadSuccess = () => {
    navigate("/candidate-dashboard");
  };

  return (
    <div>
      <h1>Upload Resume</h1>
      <p className="upload-page-subtitle">
        Upload your resume as a PDF or Word document. If you've uploaded one before, this will replace it.
      </p>
      <ResumeUploadForm onUploadSuccess={handleUploadSuccess} />
    </div>
  );
}

export default UploadResume;