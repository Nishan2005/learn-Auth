// src/App.jsx
// THE ROUTER — this is where everything comes together.
//
// Route structure:
//
//   /                → redirect to /dashboard (or /login if not authed)
//   /login           → LoginPage       (PublicRoute: redirects to /dashboard if already logged in)
//   /register        → RegisterPage    (PublicRoute: same)
//   /forgot-password → ForgotPasswordPage (PublicRoute)
//   /reset-password  → ResetPasswordPage  (PublicRoute)
//   /dashboard       → DashboardPage   (ProtectedRoute: redirects to /login if not authed)
//   /profile         → ProfilePage     (ProtectedRoute: same)
//   *                → 404 Not Found

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthoContext";
import ProtectedRoute from "./routes/ProtectedRoute";
import PublicRoute from "./routes/PublicRoute";

// Pages
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import DashboardPage from "./pages/DashboardPage";
import ProfilePage from "./pages/ProfilePage";
import ForgotPasswordPage from "./pages/ForgotPasswordPage";
import ResetPasswordPage from "./pages/ResetPasswordPage";

function App() {
  return (
    // BrowserRouter enables client-side routing (no page reloads on navigation)
    <BrowserRouter>
      {/*
        AuthProvider wraps EVERYTHING inside BrowserRouter.
        This makes auth state available to ALL components,
        including ProtectedRoute and PublicRoute.
      */}
      <AuthProvider>
        <Routes>
          {/* Root redirect */}
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          {/* ─── PUBLIC ROUTES ───────────────────────────────────────────
              These are wrapped in <PublicRoute>.
              If the user is already logged in, they get redirected to /dashboard.
          */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            }
          />
          <Route
            path="/register"
            element={
              <PublicRoute>
                <RegisterPage />
              </PublicRoute>
            }
          />
          <Route
            path="/forgot-password"
            element={
              <PublicRoute>
                <ForgotPasswordPage />
              </PublicRoute>
            }
          />
          <Route
            path="/reset-password"
            element={
              <PublicRoute>
                <ResetPasswordPage />
              </PublicRoute>
            }
          />

          {/* ─── PROTECTED ROUTES ────────────────────────────────────────
              These are wrapped in <ProtectedRoute>.
              If the user is NOT logged in, they get redirected to /login.
          */}
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />

          {/* ─── 404 ───────────────────────────────────────────────────── */}
          <Route
            path="*"
            element={
              <div style={{ padding: "2rem", textAlign: "center" }}>
                <h2>404 - Page Not Found</h2>
                <a href="/dashboard">Go home</a>
              </div>
            }
          />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
