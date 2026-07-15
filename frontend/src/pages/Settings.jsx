import { useState } from "react";
import api from "../services/api";

function Settings() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [status, setStatus] = useState("idle"); // idle | saving | success | error
  const [errorMessage, setErrorMessage] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage("");

    if (newPassword.length < 6) {
      setErrorMessage("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage("New password and confirmation do not match.");
      return;
    }

    setStatus("saving");

    try {
      await api.put("/api/auth/change-password", {
        current_password: currentPassword,
        new_password: newPassword,
      });
      setStatus("success");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setStatus("error");
      const detail = err.response && err.response.data && err.response.data.detail;
      setErrorMessage(detail || "Could not update password. Please try again.");
    }
  };

  return (
    <div>
      <h1>Settings</h1>

      <div className="profile-card">
        <h2 className="profile-card-subheading">Change Password</h2>
        <form onSubmit={handleSubmit}>
          <div className="profile-card-row profile-card-row--block">
            <label className="profile-card-label" htmlFor="current-password">
              Current Password
            </label>
            <input
              id="current-password"
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              disabled={status === "saving"}
              required
            />
          </div>

          <div className="profile-card-row profile-card-row--block">
            <label className="profile-card-label" htmlFor="new-password">
              New Password
            </label>
            <input
              id="new-password"
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              disabled={status === "saving"}
              required
            />
          </div>

          <div className="profile-card-row profile-card-row--block">
            <label className="profile-card-label" htmlFor="confirm-password">
              Confirm New Password
            </label>
            <input
              id="confirm-password"
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={status === "saving"}
              required
            />
          </div>

          <button type="submit" disabled={status === "saving"}>
            {status === "saving" ? "Updating..." : "Update Password"}
          </button>

          {status === "success" && (
            <p className="upload-status upload-status--success">Password updated successfully.</p>
          )}
          {status === "error" && errorMessage && (
            <p className="upload-status upload-status--error">{errorMessage}</p>
          )}
        </form>
      </div>
    </div>
  );
}

export default Settings;
