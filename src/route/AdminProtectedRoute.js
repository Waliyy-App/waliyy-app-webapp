import React from "react";
import { useAuthContext } from "../context/AuthContext";
import { Navigate, Outlet, useLocation } from "react-router";
import { decodeToken } from "../utils.js";

/**
 * AdminProtectedRoute
 * Guards all /admin/* routes.
 * - If the user is not authenticated → redirect to /login
 * - If the user is authenticated but does NOT have the ADMIN role → redirect to /dashboard
 * - Otherwise → render child routes via <Outlet />
 */
const AdminProtectedRoute = () => {
  const { token, isLoggedIn, authLoading, adminLoading, isAdmin } = useAuthContext();
  const location = useLocation();

  if (authLoading || adminLoading) return null;

  if (!isLoggedIn || !token) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  const decodedToken = decodeToken(token);
  if (decodedToken?.exp && decodedToken.exp < Date.now() / 1000) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  // The role is confirmed by an admin-only API call in AuthContext.
  // localStorage user data is never trusted as the source of truth.
  if (!isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }

  return <Outlet />;
};

export default AdminProtectedRoute;
