import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ children, requireRole }) => {
  const { user, initializing } = useAuth();

  if (initializing) return <div>Loading...</div>;
  if (!user) return <Navigate to="/login" replace />;

  if (requireRole && user.role !== requireRole) {
    return <Navigate to="/forbidden" replace />;
  }

  return children;
};

export default ProtectedRoute;