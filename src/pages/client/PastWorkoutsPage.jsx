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
      setPastWorkouts(Array.isArray(res?.history) ? res.history : []);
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

  return (
    <div className="min-h-screen flex bg-transparent">
      <ClientSidebar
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
                <div className="space-y-4">
                  {pastWorkouts.map((workout) => (
                    <div
                      key={workout._id}
                      className="bg-black/30 overflow-x-auto border border-white/10 rounded-2xl p-4 sm:p-6"
                    >
                      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-4 gap-2">
                        <div className="flex-1 min-w-0">
                          <h2 className="text-lg sm:text-xl font-semibold text-[#d7f7ec] break-words">
                            {workout.workout_name ||
                              workout.workout?.name ||
                              "Workout"}
                          </h2>
                          <p className="text-sm text-[#9bd8c4] mt-1 break-words">
                            {workout.performed_day} -{" "}
                            {formatDate(workout.performed_date)}
                          </p>
                        </div>
                      </div>

                      {workout.exerciseLogs &&
                        workout.exerciseLogs.length > 0 && (
                          <div className="mt-4 overflow-x-auto -mx-4 sm:mx-0">
                            <table className="w-full border-collapse text-xs sm:text-sm">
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
                                  <th className="border border-white/10 px-2 sm:px-4 py-2 text-left text-[#d7f7ec] font-semibold hidden md:table-cell">
                                    Expected Weights
                                  </th>
                                  <th className="border border-white/10 px-2 sm:px-4 py-2 text-left text-[#d7f7ec] font-semibold hidden md:table-cell">
                                    Attained Weights
                                  </th>
                                  <th className="border border-white/10 px-2 sm:px-4 py-2 text-left text-[#d7f7ec] font-semibold hidden lg:table-cell">
                                    Expected Reps
                                  </th>
                                  <th className="border border-white/10 px-2 sm:px-4 py-2 text-left text-[#d7f7ec] font-semibold hidden lg:table-cell">
                                    Attained Reps
                                  </th>
                                </tr>
                              </thead>
                              <tbody>
                                {workout.exerciseLogs.map((log, idx) => {
                                  const formatArray = (arr) => {
                                    if (!Array.isArray(arr) || arr.length === 0)
                                      return "-";
                                    return arr.join(" / ");
                                  };

                                  // Support both snake_case and camelCase for backward compatibility
                                  const exerciseName =
                                    log.exercise_name ||
                                    log.exerciseName ||
                                    "-";
                                  const plannedSets =
                                    log.planned_sets ?? log.plannedSets ?? "-";
                                  const attainedSets =
                                    log.attained_sets ??
                                    log.attainedSets ??
                                    "-";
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
                                    log.attained_reps || log.attainedReps || [];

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
                                      <td className="border border-white/10 px-2 sm:px-4 py-2 text-[#9bd8c4] hidden md:table-cell break-words">
                                        {formatArray(plannedWeights)}
                                      </td>
                                      <td className="border border-white/10 px-2 sm:px-4 py-2 text-[#15e38a] font-medium hidden md:table-cell break-words">
                                        {formatArray(attainedWeights)}
                                      </td>
                                      <td className="border border-white/10 px-2 sm:px-4 py-2 text-[#9bd8c4] hidden lg:table-cell break-words">
                                        {formatArray(plannedReps)}
                                      </td>
                                      <td className="border border-white/10 px-2 sm:px-4 py-2 text-[#15e38a] font-medium hidden lg:table-cell break-words">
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
                  ))}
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
            onClose={() =>
              setToasts((prev) => prev.filter((t) => t.id !== toast.id))
            }
          />
        ))}
      </div>
    </div>
  );
}
