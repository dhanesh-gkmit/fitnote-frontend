// src/pages/trainer/ClientWorkoutsPage.jsx
import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getSingleClient, removeClientFromSchedule } from "../../services/clientService";
import ClientInfoCard from "./components/ClientInfoCard";
import Toast from "../../components/Toast";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";

const DAYS_OF_WEEK = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

export default function ClientWorkoutsPage() {
  const { clientId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const trainerId = user?._id || user?.id;

  const [client, setClient] = useState(null);
  const [assignedWorkouts, setAssignedWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);
  const [removing, setRemoving] = useState(null);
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
      setAssignedWorkouts(Array.isArray(data.assignedWorkouts) ? data.assignedWorkouts : []);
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

  const handleRemoveWorkout = async (workoutAssignment) => {
    if (!trainerId || !clientId || !workoutAssignment.workout_id) return;
    if (!confirm(`Are you sure you want to remove this workout from ${workoutAssignment.day_of_week}?`)) return;

    const key = `${workoutAssignment.workout_id}-${workoutAssignment.day_of_week}`;
    setRemoving(key);
    try {
      await removeClientFromSchedule(trainerId, workoutAssignment.workout_id, clientId);
      pushToast("success", "Workout removed successfully.");
      await loadClientData();
    } catch (err) {
      const msg = err?.response?.data?.message || err?.response?.data?.msg || err?.message || "Failed to remove workout.";
      pushToast("error", msg);
    } finally {
      setRemoving(null);
    }
  };

  const workoutsByDay = DAYS_OF_WEEK.map((day) => ({
    day,
    workouts: assignedWorkouts.filter((aw) => aw.day_of_week === day && aw.workout),
  }));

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
            <div className="max-w-6xl mx-auto">
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4 mb-6">
                <button
                  onClick={() => navigate("/trainer/clients")}
                  className="px-3 sm:px-4 py-2 rounded-lg border border-[#15e38a] text-[#15e38a] hover:bg-[#15e38a]/10 text-xs sm:text-sm font-medium whitespace-nowrap"
                >
                  ← Back
                </button>
                <h1 className="text-2xl sm:text-3xl font-semibold text-[#d7f7ec]">Client Workouts</h1>
              </div>

              <ClientInfoCard client={client} />

              <div className="space-y-4 sm:space-y-6 max-h-[75vh] overflow-y-auto">
                {workoutsByDay.map(({ day, workouts }) => (
                  <div key={day} className="rounded-2xl border border-white/10 bg-black/45 backdrop-blur-lg p-4 sm:p-6">
                    <h2 className="text-lg sm:text-xl font-semibold text-[#d7f7ec] mb-3 sm:mb-4">{day}</h2>
                    {workouts.length === 0 ? (
                      <p className="text-[#9bd8c4] text-sm">No workout scheduled for this day.</p>
                    ) : (
                      <div className="space-y-4">
                        {workouts.map((assignment) => {
                          const workout = assignment.workout;
                          if (!workout) return null;
                          const key = `${workout._id}-${assignment.day_of_week}`;
                          return (
                            <div
                              key={key}
                              className="rounded-xl border border-[#0f544f] bg-[#052a28]/60 p-3 sm:p-4 space-y-3"
                            >
                              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                                <div className="flex-1 min-w-0">
                                  <h3 className="text-base sm:text-lg font-semibold text-[#d7f7ec] break-words">{workout.name}</h3>
                                  {workout.notes && (
                                    <p className="text-sm text-[#9bd8c4] mt-1 break-words">{workout.notes}</p>
                                  )}
                                </div>
                                <button
                                  type="button"
                                  onClick={() => handleRemoveWorkout(assignment)}
                                  disabled={removing === key}
                                  className="w-full sm:w-auto px-3 sm:px-4 py-2 rounded-lg border border-[#f87171] text-[#f87171] hover:bg-[#f87171]/10 text-xs sm:text-sm font-medium disabled:opacity-50 whitespace-nowrap"
                                >
                                  {removing === key ? "Removing…" : "Remove"}
                                </button>
                              </div>

                              {Array.isArray(workout.exercises) && workout.exercises.length > 0 && (
                                <div className="overflow-x-auto -mx-3 sm:mx-0">
                                  <table className="min-w-full text-xs sm:text-sm text-[#d7f7ec] border-t border-white/5">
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
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                ))}
              </div>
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

