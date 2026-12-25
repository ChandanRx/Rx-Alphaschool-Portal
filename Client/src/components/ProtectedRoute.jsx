import React from "react";
import { Navigate } from "react-router-dom";
import jwtDecode from "jwt-decode";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children, roles }) => {
  const { user, logout } = useAuth();
  const token = localStorage.getItem("authToken");

  if (!user?.isAuthenticated || !token) {
    return <Navigate to="/signin" replace />;
  }

  try {
    const decoded = jwtDecode(token);
    if (decoded?.exp && decoded.exp * 1000 < Date.now()) {
      logout();
      return <Navigate to="/signin" replace />;
    }
  } catch {
    logout();
    return <Navigate to="/signin" replace />;
  }

  const isDemoUser = user?.email === "demo@alpha.com";

  if (roles && !roles.includes(user.role) && !isDemoUser) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
