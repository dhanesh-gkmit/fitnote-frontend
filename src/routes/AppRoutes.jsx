import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import ProtectedRoute from "../components/ProtectedRoute.jsx";
import Forbidden from "../pages/Forbidden.jsx";

import { ROUTES } from "../config/routes";
import { ROLES } from "../config/roles";

// LOGIN
import ClientLogin from "../pages/client/ClientLogin.jsx";
import TrainerLogin from "../pages/trainer/TrainerLogin.jsx";

// TRAINER
import TrainerDashboard from "../pages/trainer/TrainerDashboard";
import ClientWorkoutsPage from "../pages/trainer/ClientWorkoutsPage";
import ClientDietPage from "../pages/trainer/ClientDietPage";
import ClientHistoryPage from "../pages/trainer/ClientHistoryPage";

// CLIENT
import ClientDashboard from "../pages/client/ClientDashboard";
import AssignedWorkoutsPage from "../pages/client/AssignedWorkoutsPage";
import AssignedDietsPage from "../pages/client/AssignedDietsPage";
import PastWorkoutsPage from "../pages/client/PastWorkoutsPage";

function AppRoutes() {
  const { user, initializing } = useAuth();

  // Full page loader
  if (initializing)
    return (
     // This one is loading test looks good with UI so not changing now
      <div className="w-full h-screen flex items-center justify-center text-xl">
        Loading...
      </div>
    );

  // Public routes (no user logged in)
  if (!user) {
    return (
      <Routes>
        <Route path={ROUTES.LOGIN} element={<ClientLogin />} />
        <Route path={ROUTES.TRAINER_LOGIN} element={<TrainerLogin />} />
        <Route path="*" element={<Navigate to={ROUTES.LOGIN} replace />} />
      </Routes>
    );
  }

  return (
    <Routes>
      {/* DEFAULT REDIRECT BASED ON ROLE */}
      <Route
        path="/"
        element={
          user.role === ROLES.TRAINER ? (
            <Navigate to={ROUTES.TRAINER_CLIENTS} replace />
          ) : (
            <Navigate to={ROUTES.CLIENT_ASSIGNED_WORKOUTS} replace />
          )
        }
      />

      {/* TRAINER ROUTES */}
      {user.role === ROLES.TRAINER && (
        <>
          {[
            ROUTES.TRAINER_DASHBOARD,
            ROUTES.TRAINER_CLIENTS,
            ROUTES.TRAINER_CLIENTS_ADD,
            ROUTES.TRAINER_CREATE_WORKOUT,
            ROUTES.TRAINER_CREATE_DIET,
            ROUTES.TRAINER_WORKOUTS,
            ROUTES.TRAINER_TEMPLATES,
          ].map((path) => (
            <Route
              key={path}
              path={path}
              element={
                <ProtectedRoute requireRole={ROLES.TRAINER}>
                  <TrainerDashboard />
                </ProtectedRoute>
              }
            />
          ))}

          <Route
            path="/trainer/clients/:clientId/workouts"
            element={
              <ProtectedRoute requireRole={ROLES.TRAINER}>
                <ClientWorkoutsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/trainer/clients/:clientId/diet"
            element={
              <ProtectedRoute requireRole={ROLES.TRAINER}>
                <ClientDietPage />
              </ProtectedRoute>
            }
          />

          <Route
            path="/trainer/clients/:clientId/history"
            element={
              <ProtectedRoute requireRole={ROLES.TRAINER}>
                <ClientHistoryPage />
              </ProtectedRoute>
            }
          />
        </>
      )}

      {/* CLIENT ROUTES */}
      {user.role === ROLES.CLIENT && (
        <>
          <Route
            path={ROUTES.CLIENT_DASHBOARD}
            element={
              <ProtectedRoute requireRole={ROLES.CLIENT}>
                <ClientDashboard />
              </ProtectedRoute>
            }
          />

          <Route
            path={ROUTES.CLIENT_ASSIGNED_WORKOUTS}
            element={
              <ProtectedRoute requireRole={ROLES.CLIENT}>
                <AssignedWorkoutsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path={ROUTES.CLIENT_ASSIGNED_DIETS}
            element={
              <ProtectedRoute requireRole={ROLES.CLIENT}>
                <AssignedDietsPage />
              </ProtectedRoute>
            }
          />

          <Route
            path={ROUTES.CLIENT_PAST_WORKOUTS}
            element={
              <ProtectedRoute requireRole={ROLES.CLIENT}>
                <PastWorkoutsPage />
              </ProtectedRoute>
            }
          />
        </>
      )}

      {/* FORBIDDEN PAGE */}
      <Route path="/forbidden" element={<Forbidden />} />

      
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default AppRoutes;
