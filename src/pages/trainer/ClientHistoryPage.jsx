import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getSingleClient } from "../../services/clientService";
import ClientInfoCard from "./components/ClientInfoCard";
import Toast from "../../components/Toast";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";

export default function ClientHistoryPage() {
  const { clientId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const trainerId = user?._id || user?.id;

  const [client, setClient] = useState(null);
  const [workoutHistory, setWorkoutHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const pushToast = useCallback((type, message) => {
    setToasts((prev) => [
      ...prev,
      { id: Date.now().toString(), type, message },
    ]);
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const loadClientData = useCallback(async () => {
    if (!trainerId || !clientId) return;
    setLoading(true);
    try {
      const data = await getSingleClient(trainerId, clientId);
      setClient(data.client);
      setWorkoutHistory(
        Array.isArray(data.workoutHistory) ? data.workoutHistory : []
      );
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.msg ||
        err?.message ||
        "Failed to load client data.";
      pushToast("error", msg);
    } finally {
      setLoading(false);
    }
  }, [trainerId, clientId, pushToast]);

  useEffect(() => {
    loadClientData();
  }, [loadClientData]);

  const handleSignOut = async () => {
    try {
      navigate("/trainer-login", { replace: true });
    } catch (err) {
      pushToast("error", "Failed to sign out");
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex bg-transparent">
        <Sidebar
          open={isMobileSidebarOpen}
          onClose={() => setIsMobileSidebarOpen(false)}
        />
        <div className="flex-1 flex flex-col min-h-screen">
          <div className="flex-1 overflow-y-auto">
            <div className="sticky top-0 z-20 bg-black/20 backdrop-blur-xl border-b border-white/10">
              <Topbar
                username={user?.username || user?.name}
                onMenuToggle={() => setIsMobileSidebarOpen((s) => !s)}
                isMenuOpen={isMobileSidebarOpen}
                onSignOut={handleSignOut}
              />
            </div>
            <main className="p-4 sm:p-6 md:p-8 pt-16 sm:pt-20 relative z-10">
              <div className="max-w-6xl mx-auto">
                <div className="text-center text-[#9bd8c4]">
                  Loading client data…
                </div>
              </div>
            </main>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-transparent">
      <Sidebar
        open={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-h-screen">
        <div className="flex-1 overflow-y-auto">
          <div className="sticky top-0 z-20 bg-black/20 backdrop-blur-xl border-b border-white/10">
            <Topbar
              username={user?.username || user?.name}
              onMenuToggle={() => setIsMobileSidebarOpen((s) => !s)}
              isMenuOpen={isMobileSidebarOpen}
              onSignOut={handleSignOut}
            />
          </div>

          <main className="p-4 sm:p-6 md:p-8 pt-16 sm:pt-20 relative z-10">
            <div className="max-w-6xl mx-auto">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 mb-6">
                <button
                  onClick={() => navigate("/trainer/clients")}
                  className="px-3 sm:px-4 py-2 rounded-lg border border-[#15e38a] text-[#15e38a] hover:bg-[#15e38a]/10 text-xs sm:text-sm font-medium whitespace-nowrap"
                >
                  ← Back
                </button>
                <h1 className="text-2xl sm:text-3xl font-semibold text-[#d7f7ec]">
                  Workout History
                </h1>
              </div>

              <ClientInfoCard client={client} />

              {workoutHistory.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-black/45 backdrop-blur-lg p-6">
                  <p className="text-[#9bd8c4]">
                    No workout history available for this client.
                  </p>
                </div>
              ) : (
                <div className="space-y-4 sm:space-y-6 max-h-[75vh] overflow-y-auto">
                  {workoutHistory.map((history) => {
                    const workout = history.workout;
                    const performedDate = history.performed_date
                      ? new Date(history.performed_date).toLocaleDateString()
                      : "—";
                    return (
                      <div
                        key={history._id}
                        className="rounded-2xl border border-white/10 bg-black/45 backdrop-blur-lg p-4 sm:p-6 space-y-4"
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1 min-w-0">
                            <h3 className="text-lg sm:text-xl font-semibold text-[#d7f7ec] break-words">
                              {workout?.name ||
                                history.workout_name ||
                                "Unknown Workout"}
                            </h3>
                            <div className="mt-2 space-y-1 text-sm text-[#9bd8c4]">
                              <p>
                                <span className="font-medium">Day:</span>{" "}
                                {history.performed_day || "—"}
                              </p>
                              <p>
                                <span className="font-medium">Date:</span>{" "}
                                {performedDate}
                              </p>
                              {history.notes && (
                                <p className="break-words">
                                  <span className="font-medium">Notes:</span>{" "}
                                  {history.notes}
                                </p>
                              )}
                            </div>
                          </div>
                        </div>

                        {Array.isArray(history.exerciseLogs) &&
                          history.exerciseLogs.length > 0 && (
                            <div className="overflow-x-auto -mx-4 sm:mx-0">
                              <table className="min-w-full text-xs sm:text-sm text-[#d7f7ec] border-t border-white/5">
                                <thead>
                                  <tr className="text-[#15e38a]">
                                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold">
                                      Exercise
                                    </th>
                                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold">
                                      Planned Sets
                                    </th>
                                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold">
                                      Attained Sets
                                    </th>
                                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold hidden md:table-cell">
                                      Planned Weights
                                    </th>
                                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold hidden md:table-cell">
                                      Attained Weights
                                    </th>
                                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold hidden lg:table-cell">
                                      Planned Reps
                                    </th>
                                    <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold hidden lg:table-cell">
                                      Attained Reps
                                    </th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {history.exerciseLogs.map((log, idx) => {
                                    // Support both snake_case and camelCase for backward compatibility
                                    const exerciseName =
                                      log.exercise_name ||
                                      log.exerciseName ||
                                      "—";
                                    const plannedSets =
                                      log.planned_sets ??
                                      log.plannedSets ??
                                      "—";
                                    const attainedSets =
                                      log.attained_sets ??
                                      log.attainedSets ??
                                      "—";
                                    const plannedWeights =
                                      log.planned_weights ||
                                      log.plannedWeights ||
                                      [];
                                    const attainedWeights =
                                      log.attained_weights ||
                                      log.attainedWeights ||
                                      [];
                                    const plannedReps =
                                      log.planned_reps || log.plannedReps || [];
                                    const attainedReps =
                                      log.attained_reps ||
                                      log.attainedReps ||
                                      [];

                                    const formatArray = (arr) => {
                                      if (
                                        !Array.isArray(arr) ||
                                        arr.length === 0
                                      )
                                        return "—";
                                      return arr.join(" / ");
                                    };

                                    return (
                                      <tr key={log._id || idx}>
                                        <td className="px-2 sm:px-4 py-2 sm:py-3 align-top break-words">
                                          {exerciseName}
                                        </td>
                                        <td className="px-2 sm:px-4 py-2 sm:py-3 align-top text-[#9bd8c4]">
                                          {plannedSets}
                                        </td>
                                        <td className="px-2 sm:px-4 py-2 sm:py-3 align-top text-[#15e38a] font-medium">
                                          {attainedSets}
                                        </td>
                                        <td className="px-2 sm:px-4 py-2 sm:py-3 align-top text-[#9bd8c4] hidden md:table-cell break-words">
                                          {formatArray(plannedWeights)}
                                        </td>
                                        <td className="px-2 sm:px-4 py-2 sm:py-3 align-top text-[#15e38a] font-medium hidden md:table-cell break-words">
                                          {formatArray(attainedWeights)}
                                        </td>
                                        <td className="px-2 sm:px-4 py-2 sm:py-3 align-top text-[#9bd8c4] hidden lg:table-cell break-words">
                                          {formatArray(plannedReps)}
                                        </td>
                                        <td className="px-2 sm:px-4 py-2 sm:py-3 align-top text-[#15e38a] font-medium hidden lg:table-cell break-words">
                                          {formatArray(attainedReps)}
                                        </td>
                                      </tr>
                                    );
                                  })}
                                </tbody>
                              </table>
                            </div>
                          )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </main>
        </div>
      </div>

      <div className="fixed right-6 bottom-6 flex flex-col gap-3 z-50">
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            id={toast.id}
            type={toast.type}
            message={toast.message}
            onClose={() => removeToast(toast.id)}
          />
        ))}
      </div>
    </div>
  );
}
