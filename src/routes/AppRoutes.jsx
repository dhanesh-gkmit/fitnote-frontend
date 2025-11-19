import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import ProtectedRoute from "../components/ProtectedRoute.jsx";
import Forbidden from "../pages/Forbidden.jsx";

import ClientLogin from "../pages/client/ClientLogin.jsx";
import TrainerLogin from "../pages/trainer/TrainerLogin.jsx";

import TrainerDashboard from "../pages/trainer/TrainerDashboard";
import ClientDashboard from "../pages/client/ClientDashboard";

//CONSTANTS IN THE SAME FILE
export const ROUTES = {
  CLIENT_LOGIN: "/login",
  TRAINER_LOGIN: "/trainer-login",

  TRAINER_DASHBOARD: "/trainer/dashboard",
  CLIENT_DASHBOARD: "/client/dashboard",

  FORBIDDEN: "/forbidden",
  ROOT: "/",
  NOT_FOUND: "*",
};

export const ROLES = {
  CLIENT: "client",
  TRAINER: "trainer",
};

function AppRoutes() {
  const { user, initializing } = useAuth();

  if (initializing) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-gray-900">
        <div className="w-10 h-10 border-4 border-gray-300 border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }


  // UNAUTHENTICATED ROUTES
  if (!user) {
    return (
      <Routes>
        <Route path={ROUTES.CLIENT_LOGIN} element={<ClientLogin />} />
        <Route path={ROUTES.TRAINER_LOGIN} element={<TrainerLogin />} />
        <Route
          path={ROUTES.NOT_FOUND}
          element={<Navigate to={ROUTES.FORBIDDEN} replace />}
        />
      </Routes>
    );
  }

  // AUTHENTICATED ROUTES
  return (
    <Routes>
      {/* Redirect root based on role */}
      <Route
        path={ROUTES.ROOT}
        element={
          user.role === ROLES.TRAINER
            ? <Navigate to={ROUTES.TRAINER_DASHBOARD} replace />
            : <Navigate to={ROUTES.CLIENT_DASHBOARD} replace />
        }
      />

      {/* TRAINER ROUTES */}
      {user.role === ROLES.TRAINER && (
        <Route
          path={ROUTES.TRAINER_DASHBOARD}
          element={
            <ProtectedRoute requireRole={ROLES.TRAINER}>
              <TrainerDashboard />
            </ProtectedRoute>
          }
        />
      )}

      {/* CLIENT ROUTES */}
      {user.role === ROLES.CLIENT && (
        <Route
          path={ROUTES.CLIENT_DASHBOARD}
          element={
            <ProtectedRoute requireRole={ROLES.CLIENT}>
              <ClientDashboard />
            </ProtectedRoute>
          }
        />
      )}

      <Route path={ROUTES.FORBIDDEN} element={<Forbidden />} />

      {/* fallback */}
      <Route path={ROUTES.NOT_FOUND} element={<Navigate to={ROUTES.FORBIDDEN} replace />} />
    </Routes>
  );
}

export default AppRoutes;
