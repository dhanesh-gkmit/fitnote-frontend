// src/pages/trainer/ClientHistoryPage.jsx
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
    setToasts((prev) => [...prev, { id: Date.now().toString(), type, message }]);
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
      setWorkoutHistory(Array.isArray(data.workoutHistory) ? data.workoutHistory : []);
      console.log("Fetched client data:", data);
    } catch (err) {
      const msg = err?.response?.data?.message || err?.response?.data?.msg || err?.message || "Failed to load client data.";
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
        <Sidebar open={isMobileSidebarOpen} onClose={() => setIsMobileSidebarOpen(false)} />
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
                <div className="text-center text-[#9bd8c4]">Loading client data…</div>
              </div>
            </main>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex bg-transparent">
      <Sidebar open={isMobileSidebarOpen} onClose={() => setIsMobileSidebarOpen(false)} />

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
            <div className="lg:max-w-6xl mx-auto">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 mb-6">
                <button
                  onClick={() => navigate("/trainer/clients")}
                  className="px-3 sm:px-4 py-2 rounded-lg border border-[#15e38a] text-[#15e38a] hover:bg-[#15e38a]/10 text-xs sm:text-sm font-medium whitespace-nowrap"
                >
                  ← Back 
                </button>
                <h1 className="text-2xl sm:text-3xl font-semibold text-[#d7f7ec]">Workout History</h1>
              </div>

              <ClientInfoCard client={client} />

              {workoutHistory.length === 0 ? (
                <div className="rounded-2xl border border-white/10 bg-black/45 backdrop-blur-lg p-6">
                  <p className="text-[#9bd8c4]">No workout history available for this client.</p>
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
                        {workout?.name || history.workout_name || "Unknown Workout"}
                      </h3>
                      <div className="mt-2 space-y-1 text-sm text-[#9bd8c4]">
                        <p>
                          <span className="font-medium">Day:</span> {history.performed_day || "—"}
                        </p>
                        <p>
                          <span className="font-medium">Date:</span> {performedDate}
                        </p>
                        {history.notes && (
                          <p className="break-words">
                            <span className="font-medium">Notes:</span> {history.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {Array.isArray(history.exerciseLogs) && history.exerciseLogs.length > 0 && (
                    <div className="overflow-x-auto -mx-4 sm:mx-0">
                      <table className="lg:min-w-full text-xs sm:text-sm text-[#d7f7ec] border-t border-white/5">
                        <thead>
                          <tr className="text-[#15e38a]">
                            <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold">Exercise</th>
                            <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold">Weight (kg)</th>
                            <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold">Reps</th>
                            <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold">Sets</th>
                          </tr>
                        </thead>
                        <tbody>
                          {history.exerciseLogs.map((log, idx) => (
                            <tr key={log._id || idx}>
                              <td className="px-2 sm:px-4 py-2 sm:py-3 align-top break-words">{log.exercise_name || "—"}</td>
                              <td className="px-2 sm:px-4 py-2 sm:py-3 align-top">{log.weight || "—"}</td>
                              <td className="px-2 sm:px-4 py-2 sm:py-3 align-top">{log.reps || "—"}</td>
                              <td className="px-2 sm:px-4 py-2 sm:py-3 align-top">{log.sets || "—"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}

                  {Array.isArray(workout?.exercises) && workout.exercises.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-white/5">
                      <p className="text-sm font-medium text-[#9bd8c4] mb-2">Planned Exercises:</p>
                      <div className="overflow-x-auto -mx-4 sm:mx-0">
                        <table className="min-w-full text-xs sm:text-sm text-[#d7f7ec]">
                          <thead>
                            <tr className="text-[#15e38a]">
                              <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold">Exercise</th>
                              <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold">Sets</th>
                              <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold">Weight × Reps</th>
                            </tr>
                          </thead>
                          <tbody>
                            {workout.exercises.map((exercise) => {
                              const maxPairs = Math.max(
                                exercise.planned_sets ?? 0,
                                exercise.planned_weights?.length || 0,
                                exercise.planned_reps?.length || 0
                              );
                              const pairs =
                                maxPairs > 0
                                  ? Array.from({ length: maxPairs }, (_, idx) => ({
                                      weight: exercise.planned_weights?.[idx],
                                      reps: exercise.planned_reps?.[idx],
                                    }))
                                  : [];
                              const displayedSets =
                                exercise.planned_sets ?? (maxPairs > 0 ? maxPairs : undefined);

                              return (
                                <tr key={exercise._id || `${workout._id}-${exercise.exercise_name}`}>
                                  <td className="px-2 sm:px-4 py-2 sm:py-3 align-top break-words">{exercise.exercise_name}</td>
                                  <td className="px-2 sm:px-4 py-2 sm:py-3 align-top">{displayedSets ?? "—"}</td>
                                  <td className="px-2 sm:px-4 py-2 sm:py-3 align-top">
                                    {pairs.length ? (
                                      <div className="space-y-1">
                                        {pairs.map((pair, idx) => (
                                          <div key={idx} className="text-xs text-[#9bd8c4]">
                                            {`${pair.weight ?? 0} kg × ${pair.reps ?? 0} reps`}
                                          </div>
                                        ))}
                                      </div>
                                    ) : (
                                      <span className="text-[#9bd8c4]">—</span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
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

