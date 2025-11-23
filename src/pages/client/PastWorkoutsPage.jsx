// src/pages/client/PastWorkoutsPage.jsx
import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import ClientSidebar from "../../components/ClientSidebar";
import Topbar from "../../components/Topbar";
import Toast from "../../components/Toast";
import { useAuth } from "../../context/AuthContext";
import { fetchPastWorkouts } from "../../services/clientDataService";

export default function PastWorkoutsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const clientId = user?._id || user?.id;

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [pastWorkouts, setPastWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);

  const pushToast = useCallback((type, message) => {
    setToasts((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random()}`, type, message },
    ]);
  }, []);

  const loadPastWorkouts = useCallback(async () => {
    if (!clientId) return;
    setLoading(true);
    try {
      const res = await fetchPastWorkouts(clientId);
      console.log("Fetched past workouts:", res);

      // backend usually sends { history: [...] } or { workoutHistory: [...] }
      const list =
        (Array.isArray(res?.history) && res.history) ||
        (Array.isArray(res?.workoutHistory) && res.workoutHistory) ||
        [];

      setPastWorkouts(list);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to load past workouts.";
      pushToast("error", msg);
    } finally {
      setLoading(false);
    }
  }, [clientId, pushToast]);

  useEffect(() => {
    loadPastWorkouts();
  }, [loadPastWorkouts]);

  async function handleSignOut() {
    try {
      await logout();
      navigate("/client-login", { replace: true });
    } catch {
      pushToast("error", "Failed to sign out");
    }
  }

  const formatDate = (dateStr) => {
    if (!dateStr) return "-";
    const date = new Date(dateStr);
    return date.toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  const formatArray = (arr) => {
    if (!Array.isArray(arr) || arr.length === 0) return "—";
    return arr.join(" / ");
  };

  return (
    <div className="min-h-screen flex bg-transparent">
      <ClientSidebar
        open={isMobileSidebarOpen}
        onClose={() => setIsMobileSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-h-screen">
        <div className="flex-1 overflow-y-auto">
          {/* Topbar */}
          <div className="sticky top-0 z-20 bg-black/20 backdrop-blur-xl border-b border-white/10">
            <Topbar
              username={user?.username || user?.name}
              onMenuToggle={() => setIsMobileSidebarOpen((s) => !s)}
              isMenuOpen={isMobileSidebarOpen}
              onSignOut={handleSignOut}
            />
          </div>

          {/* page scroll only vertical; table ke wrapper pe horizontal */}
          <main className="p-4 sm:p-6 md:p-8 pt-16 sm:pt-20 pb-20 sm:pb-40 relative z-10">
            <div className="max-w-7xl mx-auto">
              <h1 className="text-2xl sm:text-3xl font-bold text-[#d7f7ec] mb-6 sm:mb-8">
                Past Workouts
              </h1>

              {loading ? (
                <div className="text-white/70">Loading...</div>
              ) : pastWorkouts.length === 0 ? (
                <div className="text-center text-white/70 py-12">
                  No past workouts recorded.
                </div>
              ) : (
                <div className="space-y-4 max-w-[380px] sm:max-w-[650px] md:max-w-[600px] lg:max-w-[800px] xl:max-w-[1000px] 2xl:max-w-7xl mx-auto">
                  {pastWorkouts.map((workout) => (
                    <div
                      key={workout._id}
                      className="bg-black/30 border border-white/10 rounded-2xl p-4 sm:p-6"
                    >
                      {/* Header */}
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-2">
                        <div className="flex-1 min-w-0">
                          <h2 className="text-lg sm:text-xl font-semibold text-[#d7f7ec] break-words">
                            {workout.workout_name ||
                              workout.workout?.name ||
                              "Workout"}
                          </h2>
                          <p className="text-sm text-[#9bd8c4] mt-1 break-words">
                            {formatDate(workout.performed_date)}
                          </p>
                        </div>
                      </div>

                      {/* TABLE (CLIENT VIEW) */}
                      {Array.isArray(workout.exerciseLogs) &&
                        workout.exerciseLogs.length > 0 && (
                          <div className="mt-4 -mx-4 sm:mx-0">
                            <div
                              className="overflow-x-auto px-4 sm:px-0"
                              style={{
                                WebkitOverflowScrolling: "touch",
                                overscrollBehaviorX: "contain",
                              }}
                            >
                              <table className="min-w-[900px] w-full border-collapse text-xs sm:text-sm">
                                <thead>
                                  <tr className="bg-white/5">
                                    <th className="border border-white/10 px-2 sm:px-4 py-2 text-left text-[#d7f7ec] font-semibold">
                                      Exercise
                                    </th>
                                    <th className="border border-white/10 px-2 sm:px-4 py-2 text-center text-[#d7f7ec] font-semibold">
                                      Expected Sets
                                    </th>
                                    <th className="border border-white/10 px-2 sm:px-4 py-2 text-center text-[#d7f7ec] font-semibold">
                                      Attained Sets
                                    </th>
                                    <th className="border border-white/10 px-2 sm:px-4 py-2 text-left text-[#d7f7ec] font-semibold">
                                      Expected Weights
                                    </th>
                                    <th className="border border-white/10 px-2 sm:px-4 py-2 text-left text-[#d7f7ec] font-semibold">
                                      Attained Weights
                                    </th>
                                    <th className="border border-white/10 px-2 sm:px-4 py-2 text-left text-[#d7f7ec] font-semibold">
                                      Expected Reps
                                    </th>
                                    <th className="border border-white/10 px-2 sm:px-4 py-2 text-left text-[#d7f7ec] font-semibold">
                                      Attained Reps
                                    </th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {workout.exerciseLogs.map((log, idx) => {
                                    const exerciseName =
                                      log.exercise_name ||
                                      log.exerciseName ||
                                      "—";

                                    const plannedSets =
                                      log.planned_sets ??
                                      log.plannedSets ??
                                      log.expected_sets ??
                                      "—";
                                    const attainedSets =
                                      log.attained_sets ??
                                      log.attainedSets ??
                                      log.completed_sets ??
                                      log.sets ??
                                      "—";

                                    const plannedWeights =
                                      log.planned_weights ||
                                      log.plannedWeights ||
                                      [];
                                    const attainedWeights =
                                      log.attained_weights ||
                                      log.attainedWeights ||
                                      (log.weight != null ? [log.weight] : []);

                                    const plannedReps =
                                      log.planned_reps ||
                                      log.plannedReps ||
                                      [];
                                    const attainedReps =
                                      log.attained_reps ||
                                      log.attainedReps ||
                                      (log.reps != null ? [log.reps] : []);

                                    return (
                                      <tr key={idx} className="hover:bg-white/5">
                                        <td className="border border-white/10 px-2 sm:px-4 py-2 text-[#d7f7ec] break-words">
                                          {exerciseName}
                                        </td>
                                        <td className="border border-white/10 px-2 sm:px-4 py-2 text-center text-[#9bd8c4]">
                                          {plannedSets}
                                        </td>
                                        <td className="border border-white/10 px-2 sm:px-4 py-2 text-center text-[#15e38a] font-medium">
                                          {attainedSets}
                                        </td>
                                        <td className="border border-white/10 px-2 sm:px-4 py-2 text-[#9bd8c4] break-words">
                                          {formatArray(plannedWeights)}
                                        </td>
                                        <td className="border border-white/10 px-2 sm:px-4 py-2 text-[#15e38a] font-medium break-words">
                                          {formatArray(attainedWeights)}
                                        </td>
                                        <td className="border border-white/10 px-2 sm:px-4 py-2 text-[#9bd8c4] break-words">
                                          {formatArray(plannedReps)}
                                        </td>
                                        <td className="border border-white/10 px-2 sm:px-4 py-2 text-[#15e38a] font-medium break-words">
                                          {formatArray(attainedReps)}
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
                  ))}
                </div>
              )}
            </div>
          </main>
        </div>
      </div>

      {/* Toasts */}
      <div className="fixed right-6 bottom-6 flex flex-col gap-3 z-50">
        {toasts.map((toast) => (
          <Toast
            key={toast.id}
            id={toast.id}
            type={toast.type}
            message={toast.message}
            onClose={() =>
              setToasts((prev) => prev.filter((t) => t.id !== toast.id))
            }
          />
        ))}
      </div>
    </div>
  );
}
