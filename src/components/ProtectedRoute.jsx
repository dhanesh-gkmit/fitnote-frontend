import React from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { login } from "../services/authService";
import { ROUTES } from "../routes/AppRoutes";
const protectedRoutePaths={
       login:ROUTES.CLIENT_LOGIN,
       forbidden:ROUTES.FORBIDDEN
}


const ProtectedRoute = ({ children, requireRole }) => {
  const { user, initializing } = useAuth();

  if (initializing) return <div>Loading...</div>;
  if (!user) return <Navigate to={ProtectedRoute.login} replace />;

  if (requireRole && user.role !== requireRole) {
    return <Navigate to={ProtectedRoute.forbidden} replace />;
  }

  return children;
};

export default ProtectedRoute;