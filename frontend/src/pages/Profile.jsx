import { useEffect, useState } from "react";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";

function Profile() {
  const { updateUser } = useAuth();
  const [profile, setProfile] = useState(null);
  const [name, setName] = useState("");
  const [status, setStatus] = useState("loading"); // loading | idle | saving | success | error
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await api.get("/api/auth/me");
        setProfile(response.data);
        setName(response.data.name);
        setStatus("idle");
      } catch {
        setStatus("error");
      }
    };
    fetchProfile();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMessage("Name cannot be empty.");
      return;
    }

    setStatus("saving");
    setErrorMessage("");

    try {
      const response = await api.put("/api/auth/me", { name });
      setProfile(response.data);
      updateUser({ name: response.data.name });
      setStatus("success");
    } catch (err) {
      setStatus("error");
      const detail = err.response && err.response.data && err.response.data.detail;
      setErrorMessage(detail || "Could not update profile. Please try again.");
    }
  };

  if (status === "loading") {
    return <p>Loading your profile...</p>;
  }

  if (!profile) {
    return <p className="upload-status upload-status--error">Couldn't load your profile.</p>;
  }

  return (
    <div>
      <h1>Profile</h1>

      <div className="profile-card">
        <form onSubmit={handleSubmit}>
          <div className="profile-card-row profile-card-row--block">
            <label className="profile-card-label" htmlFor="profile-name">
              Full Name
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={status === "saving"}
            />
          </div>

          <div className="profile-card-row">
            <span className="profile-card-label">Email</span>
            <span className="profile-card-value">{profile.email}</span>
          </div>

          <div className="profile-card-row">
            <span className="profile-card-label">Role</span>
            <span className="profile-card-value">
              {profile.role.charAt(0).toUpperCase() + profile.role.slice(1)}
            </span>
          </div>

          <div className="profile-card-row">
            <span className="profile-card-label">Member since</span>
            <span className="profile-card-value">
              {new Date(profile.created_at).toLocaleDateString(undefined, {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </span>
          </div>

          <button type="submit" disabled={status === "saving"}>
            {status === "saving" ? "Saving..." : "Save Changes"}
          </button>

          {status === "success" && (
            <p className="upload-status upload-status--success">Profile updated successfully.</p>
          )}
          {status === "error" && errorMessage && (
            <p className="upload-status upload-status--error">{errorMessage}</p>
          )}
        </form>
      </div>
    </div>
  );
}

export default Profile;
