import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children, roles }) => {
  const { user } = useAuth();


  if (!user?.isAuthenticated) {
    return <Navigate to="/signin" replace />;
  }

  const isDemoUser = user?.email === "demo@alpha.com";

  if (roles && !roles.includes(user.role) && !isDemoUser) {
    return <Navigate to="/" replace />;
  }

  return children;
};

export default ProtectedRoute;
