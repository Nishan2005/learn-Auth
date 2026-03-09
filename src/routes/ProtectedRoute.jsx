// src/routes/ProtectedRoute.jsx
// This component GUARDS routes that require authentication.
//
// HOW IT WORKS:
// - Wrap any page/route with <ProtectedRoute> 
// - If user is NOT logged in → redirect to /login
// - If user IS logged in → show the page normally
//
// USAGE in your router:
//   <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />

import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../hooks/useAuth";

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  // While we're checking if the user is logged in (on app startup),
  // show a loading indicator instead of immediately redirecting.
  // Without this, the app would redirect logged-in users to /login
  // for a split second before realizing they have a valid token.
  if (isLoading) {
    return (
      <div style={{ padding: "2rem", textAlign: "center" }}>
        <p>Checking authentication...</p>
      </div>
    );
  }

  // Not logged in → send to login page
  // The `replace` prop replaces the current history entry
  // so pressing "back" doesn't bring them back to the protected page
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Logged in → render the protected content
  // `children` is used when you wrap components: <ProtectedRoute><Page /></ProtectedRoute>
  // `<Outlet />` is used when nesting routes in the router config (both patterns work)
  return children ? children : <Outlet />;
};

export default ProtectedRoute;
