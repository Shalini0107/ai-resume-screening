import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./layouts/DashboardLayout";
import Login from "./pages/Login";
import RecruiterDashboard from "./pages/RecruiterDashboard";
import RecruiterOverview from "./pages/RecruiterOverview";
import PostJob from "./pages/PostJob";
import CandidateDashboard from "./pages/CandidateDashboard";
import UploadResume from "./pages/UploadResume";
import BrowseJobs from "./pages/BrowseJobs";
import JobDetails from "./pages/JobDetails";
import JobRanking from "./pages/JobRanking";
import Reports from "./pages/Reports";
import Applications from "./pages/Applications";
import MatchResults from "./pages/MatchResults";
import Applicants from "./pages/Applicants";
import MyResume from "./pages/MyResume";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";
import RecommendedJobsPage from "./pages/RecommendedJobsPage";
function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<Navigate to="/login" />} />
          <Route path="/login" element={<Login />} />
          <Route
            path="/recruiter-dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <RecruiterOverview />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/candidate-dashboard"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <CandidateDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/upload-resume"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <UploadResume />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
          path="/browse-jobs"
          element={
            <ProtectedRoute>
              <DashboardLayout>
                <BrowseJobs />
              </DashboardLayout>
            </ProtectedRoute>
          }
          />
          <Route
            path="/browse-jobs/:jobId"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <JobDetails />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/recommended-jobs"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <RecommendedJobsPage />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/post-job"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <PostJob />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/manage-jobs"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <RecruiterDashboard />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/ai-match-results"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <JobRanking />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/reports"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <Reports />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/applications"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <Applications />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/match-results"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <MatchResults />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/applicants"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <Applicants />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/my-resume"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <MyResume />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <Profile />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
          <Route
            path="/settings"
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <Settings />
                </DashboardLayout>
              </ProtectedRoute>
            }
          />
        </Routes>

      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;