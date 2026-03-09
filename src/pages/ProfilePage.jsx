// src/pages/ProfilePage.jsx
// Another PROTECTED PAGE that shows how to:
// 1. Display current user info from /manage/info
// 2. Update email or password via POST /manage/info

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { getManageInfo, updateManageInfo } from "../api/authApi";
import { useAuth } from "../hooks/useAuth";

const ProfilePage = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const [userInfo, setUserInfo] = useState(null);
  const [newEmail, setNewEmail] = useState("");
  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Load user info when page loads
  useEffect(() => {
    const loadUser = async () => {
      try {
        // GET /manage/info - axiosInstance auto-attaches the Bearer token
        const info = await getManageInfo();
        setUserInfo(info);
        setNewEmail(info.email);
      } catch (err) {
        setError("Failed to load user info.");
      }
    };
    loadUser();
  }, []);

  const handleUpdate = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    setIsSubmitting(true);

    try {
      // Build update payload - only include fields that changed
      const payload = {};
      if (newEmail && newEmail !== userInfo?.email) {
        payload.newEmail = newEmail;
      }
      if (newPassword) {
        payload.newPassword = newPassword;
        payload.oldPassword = oldPassword;
      }

      // POST /manage/info — updates user email or password
      await updateManageInfo(payload);
      setMessage("Profile updated successfully!");
      setOldPassword("");
      setNewPassword("");

      // Reload user info to reflect changes
      const updated = await getManageInfo();
      setUserInfo(updated);
    } catch (err) {
      const data = err.response?.data;
      setError(data?.detail || data?.title || "Update failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>Profile</h1>
        <div style={styles.headerButtons}>
          <button onClick={() => navigate("/dashboard")} style={styles.backBtn}>
            ← Dashboard
          </button>
          <button
            onClick={async () => {
              await logout();
              navigate("/login");
            }}
            style={styles.logoutBtn}
          >
            Logout
          </button>
        </div>
      </div>

      {/* Current Info */}
      <div style={styles.card}>
        <h3>Current Info</h3>
        <p><strong>Email:</strong> {userInfo?.email ?? "Loading..."}</p>
        <p>
          <strong>Email Confirmed:</strong>{" "}
          {userInfo?.isEmailConfirmed ? "✅ Yes" : "❌ No"}
        </p>
      </div>

      {/* Update Form */}
      <div style={styles.card}>
        <h3>Update Profile</h3>

        {error && <div style={styles.error}>{error}</div>}
        {message && <div style={styles.success}>{message}</div>}

        <form onSubmit={handleUpdate}>
          {/* Email update */}
          <div style={styles.field}>
            <label style={styles.label}>New Email</label>
            <input
              type="email"
              value={newEmail}
              onChange={(e) => setNewEmail(e.target.value)}
              style={styles.input}
            />
          </div>

          <hr style={{ margin: "1rem 0" }} />
          <p style={{ color: "#666", fontSize: "0.9rem" }}>
            Leave password fields blank to keep current password.
          </p>

          {/* Password update */}
          <div style={styles.field}>
            <label style={styles.label}>Current Password</label>
            <input
              type="password"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              style={styles.input}
              placeholder="Required to change password"
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>New Password</label>
            <input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              style={styles.input}
              placeholder="Leave blank to keep current"
            />
          </div>

          <button type="submit" disabled={isSubmitting} style={styles.button}>
            {isSubmitting ? "Saving..." : "Save Changes"}
          </button>
        </form>
      </div>
    </div>
  );
};

const styles = {
  container: { maxWidth: "700px", margin: "0 auto", padding: "2rem" },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "2rem",
  },
  headerButtons: { display: "flex", gap: "0.75rem" },
  backBtn: {
    padding: "0.5rem 1rem",
    backgroundColor: "#6c757d",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
  },
  logoutBtn: {
    padding: "0.5rem 1rem",
    backgroundColor: "#dc3545",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
  },
  card: {
    backgroundColor: "white",
    padding: "1.5rem",
    borderRadius: "8px",
    boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
    marginBottom: "1.5rem",
  },
  error: {
    backgroundColor: "#fee",
    color: "#c00",
    padding: "0.75rem",
    borderRadius: "4px",
    marginBottom: "1rem",
    border: "1px solid #fcc",
  },
  success: {
    backgroundColor: "#efe",
    color: "#060",
    padding: "0.75rem",
    borderRadius: "4px",
    marginBottom: "1rem",
    border: "1px solid #cfc",
  },
  field: { marginBottom: "1rem" },
  label: { display: "block", marginBottom: "0.25rem", fontWeight: "500" },
  input: {
    width: "100%",
    padding: "0.5rem",
    border: "1px solid #ddd",
    borderRadius: "4px",
    fontSize: "1rem",
    boxSizing: "border-box",
  },
  button: {
    width: "100%",
    padding: "0.75rem",
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "4px",
    fontSize: "1rem",
    cursor: "pointer",
    marginTop: "0.5rem",
  },
};

export default ProfilePage;
