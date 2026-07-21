import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Mail, Lock } from "lucide-react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

const DEMO_ACCOUNTS = {
  recruiter: { email: "recruiter.seed@example.com", password: "Recruiter123" },
  candidate: { email: "candidate1.seed@example.com", password: "Candidate123" },
};

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const fillDemoAccount = (role) => {
    setError("");
    setEmail(DEMO_ACCOUNTS[role].email);
    setPassword(DEMO_ACCOUNTS[role].password);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await api.post("/api/auth/login", { email, password });
      const { user, access_token } = response.data;

      login(user, access_token);

      if (user.role === "recruiter") {
        navigate("/recruiter-dashboard");
      } else {
        navigate("/candidate-dashboard");
      }
    } catch (err) {
      setError(err.response?.data?.detail || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">
        <div className="login-brand">
          <div className="login-brand-mark">AI</div>
          <span>Resume Screening</span>
        </div>

        <h2 className="login-heading">Welcome back</h2>
        <p className="login-subtitle">Sign in to continue to your dashboard.</p>

        <div className="demo-login-row">
          <button
            type="button"
            className="btn btn-secondary demo-login-btn"
            onClick={() => fillDemoAccount("recruiter")}
            disabled={loading}
          >
            Login as Recruiter
          </button>
          <button
            type="button"
            className="btn btn-secondary demo-login-btn"
            onClick={() => fillDemoAccount("candidate")}
            disabled={loading}
          >
            Login as Candidate
          </button>
        </div>

        <div className="login-divider">
          <span>or sign in manually</span>
        </div>

        <form onSubmit={handleSubmit} className="login-form">
          <div className="login-field">
            <label htmlFor="login-email">Email</label>
            <div className="login-input-wrap">
              <Mail size={16} />
              <input
                id="login-email"
                type="email"
                placeholder="name@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                required
              />
            </div>
          </div>

          <div className="login-field">
            <label htmlFor="login-password">Password</label>
            <div className="login-input-wrap">
              <Lock size={16} />
              <input
                id="login-password"
                type="password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
                required
              />
            </div>
          </div>

          {error && <p className="login-error">{error}</p>}

          <button type="submit" className="btn btn-primary login-submit" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default Login;
