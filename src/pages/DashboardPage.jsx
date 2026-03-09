// src/pages/DashboardPage.jsx
// A PROTECTED PAGE — only accessible when logged in.
// ProtectedRoute wraps this in the router, so unauthenticated
// users are automatically redirected to /login.

import { useAuth } from "../hooks/useAuth";
import { useNavigate } from "react-router-dom";

const DashboardPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout(); // Calls POST /logout on the API, clears local storage
    navigate("/login");
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>Dashboard</h1>
        <button onClick={handleLogout} style={styles.logoutBtn}>
          Logout
        </button>
      </div>

      <div style={styles.card}>
        <h2>Welcome!</h2>

        {/* Show user info from the /manage/info endpoint */}
        <div style={styles.infoRow}>
          <span style={styles.label}>Email:</span>
          <span>{user?.email}</span>
        </div>

        <div style={styles.infoRow}>
          <span style={styles.label}>Email Confirmed:</span>
          <span>{user?.isEmailConfirmed ? "✅ Yes" : "❌ No"}</span>
        </div>
      </div>

      <div style={styles.card}>
        <h3>Navigation Demo</h3>
        <p>
          This page is protected. If you log out and try to visit{" "}
          <code>/dashboard</code>, you'll be redirected to <code>/login</code>.
        </p>
        <button
          onClick={() => navigate("/profile")}
          style={styles.navBtn}
        >
          Go to Profile (also protected)
        </button>
      </div>
    </div>
  );
};

const styles = {
  container: { maxWidth: "800px", margin: "0 auto", padding: "2rem" },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "2rem",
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
  infoRow: {
    display: "flex",
    gap: "1rem",
    padding: "0.5rem 0",
    borderBottom: "1px solid #eee",
  },
  label: { fontWeight: "bold", minWidth: "150px" },
  navBtn: {
    marginTop: "1rem",
    padding: "0.5rem 1rem",
    backgroundColor: "#007bff",
    color: "white",
    border: "none",
    borderRadius: "4px",
    cursor: "pointer",
  },
};

export default DashboardPage;
