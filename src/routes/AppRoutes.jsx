import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import ProtectedRoute from "../components/ProtectedRoute.jsx";
import Forbidden from "../pages/Forbidden.jsx";

import Login from "../pages/client/ClientLogin.jsx";
import TrainerLogin from "../pages/trainer/TrainerLogin.jsx";

// TRAINER
import TrainerDashboard from "../pages/trainer/TrainerDashboard";
import ClientWorkoutsPage from "../pages/trainer/ClientWorkoutsPage";
import ClientDietPage from "../pages/trainer/ClientDietPage";
import ClientHistoryPage from "../pages/trainer/ClientHistoryPage";

// CLIENT
import ClientDashboard from "../pages/client/ClientDashboard";
import ClientLogin from "../pages/client/ClientLogin.jsx";
import AssignedWorkoutsPage from "../pages/client/AssignedWorkoutsPage";
import AssignedDietsPage from "../pages/client/AssignedDietsPage";
import PastWorkoutsPage from "../pages/client/PastWorkoutsPage";

function AppRoutes() {
  const { user, initializing } = useAuth();

  if (initializing) return <div>Loading...</div>;

  if (!user) {
    return (
      <Routes>
        <Route path="/login" element={<ClientLogin />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
        <Route path="/trainer-login" element={<TrainerLogin />} />
      </Routes>
    );
  }

  return (
    <Routes>
      <Route
        path="/"
        element={
          user.role === "trainer" ? (
            <Navigate to="/trainer/clients" replace />
          ) : (
            <Navigate to="/client/assigned-workouts" replace />
          )
        }
      />

      {/* TRAINER ROUTES */}
      {user.role === "trainer" && (
        <>
          {[
            "/trainer/dashboard",
            "/trainer/clients",
            "/trainer/clients/add",
            "/trainer/create-workout",
            "/trainer/create-diet",
            "/trainer/workouts",
            "/trainer/templates",
          ].map((path) => (
            <Route
              key={path}
              path={path}
              element={
                <ProtectedRoute requireRole="trainer">
                  <TrainerDashboard />
                </ProtectedRoute>
              }
            />
          ))}
          <Route
            path="/trainer/clients/:clientId/workouts"
            element={
              <ProtectedRoute requireRole="trainer">
                <ClientWorkoutsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/trainer/clients/:clientId/diet"
            element={
              <ProtectedRoute requireRole="trainer">
                <ClientDietPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/trainer/clients/:clientId/history"
            element={
              <ProtectedRoute requireRole="trainer">
                <ClientHistoryPage />
              </ProtectedRoute>
            }
          />
        </>
      )}

      {/* CLIENT ROUTES */}
      {user.role === "client" && (
        <>
          <Route
            path="/client/dashboard"
            element={
              <ProtectedRoute requireRole="client">
                <ClientDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/client/assigned-workouts"
            element={
              <ProtectedRoute requireRole="client">
                <AssignedWorkoutsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/client/assigned-diets"
            element={
              <ProtectedRoute requireRole="client">
                <AssignedDietsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/client/past-workouts"
            element={
              <ProtectedRoute requireRole="client">
                <PastWorkoutsPage />
              </ProtectedRoute>
            }
          />
        </>
      )}

      <Route path="/forbidden" element={<Forbidden />} />
      {/* fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;
