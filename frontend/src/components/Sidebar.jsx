import { NavLink } from "react-router-dom";
import {
  LayoutDashboard, UploadCloud, FileText, Search, Sparkles,
  ClipboardList, Target, User, Settings, Briefcase, PlusCircle,
  Users, BarChart3,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";

const candidateLinks = [
  { to: "/candidate-dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/upload-resume", label: "Upload Resume", icon: UploadCloud },
  { to: "/my-resume", label: "My Resume", icon: FileText },
  { to: "/browse-jobs", label: "Browse Jobs", icon: Search },
  { to: "/recommended-jobs", label: "Recommended Jobs", icon: Sparkles },
  { to: "/applications", label: "Applications", icon: ClipboardList },
  { to: "/match-results", label: "Match Results", icon: Target },
];

const recruiterLinks = [
  { to: "/recruiter-dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/post-job", label: "Post Job", icon: PlusCircle },
  { to: "/manage-jobs", label: "Manage Jobs", icon: Briefcase },
  { to: "/applicants", label: "Applicants", icon: Users },
  { to: "/ai-match-results", label: "AI Match Results", icon: Target },
  { to: "/reports", label: "Reports", icon: BarChart3 },
];

function Sidebar({ collapsed, mobileOpen, onCloseMobile }) {
  const { user } = useAuth();
  const links = user?.role === "recruiter" ? recruiterLinks : candidateLinks;

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""} ${mobileOpen ? "mobile-open" : ""}`}>
      <div className="sidebar-brand">
        <div className="sidebar-brand-mark">AI</div>
        <span>Resume Screening</span>
      </div>

      <nav className="sidebar-nav">
        <div className="sidebar-section-label">
          {user?.role === "recruiter" ? "Recruiter" : "Candidate"}
        </div>
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={onCloseMobile}
            className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
          >
            <Icon />
            <span>{label}</span>
          </NavLink>
        ))}

        <div className="sidebar-section-label">Account</div>
        <NavLink to="/profile" onClick={onCloseMobile} className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}>
          <User />
          <span>Profile</span>
        </NavLink>
        <NavLink to="/settings" onClick={onCloseMobile} className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}>
          <Settings />
          <span>Settings</span>
        </NavLink>
      </nav>
    </aside>
  );
}

export default Sidebar;