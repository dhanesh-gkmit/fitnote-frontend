import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import ClientSidebar from "../../components/ClientSidebar";
import Topbar from "../../components/Topbar";
import Toast from "../../components/Toast";
import { useAuth } from "../../context/AuthContext";
import { fetchAssignedWorkouts } from "../../services/clientDataService";
import WorkoutDetailModal from "./components/WorkoutDetailModal";

const DAYS_OF_WEEK = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export default function AssignedWorkoutsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const clientId = user?._id || user?.id;

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [assignedWorkouts, setAssignedWorkouts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedWorkout, setSelectedWorkout] = useState(null);
  const [showWorkoutDetail, setShowWorkoutDetail] = useState(false);

  const pushToast = useCallback((type, message) => {
    setToasts((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random()}`, type, message },
    ]);
  }, []);

  const loadAssignedWorkouts = useCallback(async () => {
    if (!clientId) return;
    setLoading(true);
    try {
      const res = await fetchAssignedWorkouts(clientId);
      setAssignedWorkouts(Array.isArray(res?.workouts) ? res.workouts : []);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to load assigned workouts.";
      pushToast("error", msg);
    } finally {
      setLoading(false);
    }
  }, [clientId, pushToast]);

  useEffect(() => {
    loadAssignedWorkouts();
  }, [loadAssignedWorkouts]);

  const handleViewWorkout = (workoutData) => {
    setSelectedWorkout(workoutData);
    setShowWorkoutDetail(true);
  };

  const handleCloseWorkoutDetail = () => {
    setShowWorkoutDetail(false);
    setSelectedWorkout(null);
  };

  const handleWorkoutSubmitted = () => {
    pushToast("success", "Workout report submitted successfully!");
    handleCloseWorkoutDetail();
    loadAssignedWorkouts();
  };

  // Group workouts by day
  const workoutsByDay = assignedWorkouts.reduce((acc, workout) => {
    const day = workout.day || workout.day_of_week;
    if (!acc[day]) acc[day] = [];
    acc[day].push(workout);
    return acc;
  }, {});

  async function handleSignOut() {
    try {
      await logout();
      navigate("/client-login", { replace: true });
    } catch {
      pushToast("error", "Failed to sign out");
    }
  }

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
                Assigned Workouts
              </h1>

              {loading ? (
                <div className="text-white/70">Loading...</div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  {DAYS_OF_WEEK.map((day) => {
                    const dayWorkouts = workoutsByDay[day] || [];
                    if (dayWorkouts.length === 0) return null;

                    return (
                      <div
                        key={day}
                        className="bg-black/30 border border-white/10 rounded-2xl p-4 sm:p-6 hover:border-[#15e38a]/50 transition-colors"
                      >
                        <h2 className="text-lg sm:text-xl font-semibold text-[#d7f7ec] mb-3 sm:mb-4">
                          {day}
                        </h2>
                        <div className="space-y-3">
                          {dayWorkouts.map((workout) => (
                            <div
                              key={workout._id}
                              className="bg-white/5 rounded-lg p-3 sm:p-4 border border-white/10"
                            >
                              <div className="font-medium text-sm sm:text-base text-[#d7f7ec] mb-2 break-words">
                                {workout.workout?.name || "Workout"}
                              </div>
                              <button
                                onClick={() => handleViewWorkout(workout)}
                                className="w-full px-3 sm:px-4 py-2 rounded-lg bg-[#15e38a] text-black text-sm sm:text-base font-semibold hover:bg-[#12c977] transition-colors"
                              >
                                View
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {!loading && assignedWorkouts.length === 0 && (
                <div className="text-center text-white/70 py-12">
                  No assigned workouts found.
                </div>
              )}
            </div>
          </main>
        </div>
      </div>

      {showWorkoutDetail && selectedWorkout && (
        <WorkoutDetailModal
          workoutData={selectedWorkout}
          clientId={clientId}
          onClose={handleCloseWorkoutDetail}
          onSubmitted={handleWorkoutSubmitted}
        />
      )}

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
