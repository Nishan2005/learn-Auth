// src/context/AuthContext.jsx
// This is the AUTH CONTEXT - it provides authentication state to the entire app.
//
// React Context lets you share data (like "is the user logged in?")
// across all components WITHOUT passing props down manually every level.
//
// Think of it like a global store specifically for auth state.

import { createContext, useState, useEffect, useCallback } from "react";
import {
  login as loginApi,
  logout as logoutApi,
  getManageInfo,
} from "../api/authApi";

// Step 1: Create the context object
// This is what components will import to READ auth state
export const AuthContext = createContext(null);

// Step 2: Create the Provider component
// This WRAPS your app and makes auth state available everywhere inside it
export const AuthProvider = ({ children }) => {
  // ── STATE ──────────────────────────────────────────────────────
  const [user, setUser] = useState(null); // Stores user info (email, etc.)
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [isLoading, setIsLoading] = useState(true); // True while checking if user is already logged in

  // ── ON APP LOAD: Check if user is already logged in ───────────
  // When the app starts, check localStorage for existing tokens.
  // If found, verify them by calling the API.
  useEffect(() => {
    const initializeAuth = async () => {
      const accessToken = localStorage.getItem("accessToken");

      if (!accessToken) {
        // No token = definitely not logged in
        setIsLoading(false);
        return;
      }

      try {
        // Token exists - verify it by fetching user info
        // The axiosInstance will automatically attach the token
        // If token is expired, the interceptor will auto-refresh it
        const userInfo = await getManageInfo();
        setUser(userInfo);
        setIsAuthenticated(true);
      } catch (error) {
        // Token is invalid and refresh failed - clear everything
        console.error("Session restoration failed:", error);
        localStorage.clear();
        setUser(null);
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    initializeAuth();
  }, []); // Empty array = runs only once when component mounts

  // ── LOGIN FUNCTION ─────────────────────────────────────────────
  // useCallback prevents this function from being recreated on every render
  const login = useCallback(async (email, password) => {
    // loginApi calls POST /login on your .NET backend
    const data = await loginApi(email, password);

    // .NET Identity returns: { tokenType, accessToken, expiresIn, refreshToken }
    const { accessToken, refreshToken } = data;

    // Store tokens in localStorage so they persist across page refreshes
    // NOTE: For high-security apps, consider httpOnly cookies instead
    localStorage.setItem("accessToken", accessToken);
    localStorage.setItem("refreshToken", refreshToken);

    // Fetch user details now that we're logged in
    const userInfo = await getManageInfo();
    setUser(userInfo);
    setIsAuthenticated(true);

    return data;
  }, []);

  // ── LOGOUT FUNCTION ────────────────────────────────────────────
  const logout = useCallback(async () => {
    try {
      // Tell the server to invalidate the refresh token
      await logoutApi();
    } catch (error) {
      // Even if the server call fails, we still log out locally
      console.error("Logout API call failed:", error);
    } finally {
      // Always clear local state and storage
      localStorage.clear();
      setUser(null);
      setIsAuthenticated(false);
    }
  }, []);

  // ── WHAT WE SHARE WITH THE REST OF THE APP ─────────────────────
  const value = {
    user, // { email, isEmailConfirmed }
    isAuthenticated, // boolean
    isLoading, // boolean - true while checking session on startup
    login, // function(email, password) => Promise
    logout, // function() => Promise
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
