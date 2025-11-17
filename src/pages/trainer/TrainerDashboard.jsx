// src/pages/trainer/TrainerDashboard.jsx
import React, { useEffect, useState, useCallback } from "react";
import { useLocation, Link, useNavigate } from "react-router-dom";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";
import Toast from "../../components/Toast";
import { useAuth } from "../../context/AuthContext";
import { useClients } from "../../context/ClientsContext";
import { createClient } from "../../services/clientService";
import { createWorkout } from "../../services/workoutService";

export default function TrainerDashboard() {
  const [toasts, setToasts] = useState([]);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    password: "",
    fullName: "",
    age: "",
    weight: "",
    height: "",
  });
  const [creating, setCreating] = useState(false);
  const [workoutForm, setWorkoutForm] = useState({
    name: "",
    notes: "",
    exercises: [
      {
        exercise_name: "",
        sets: [{ weight: "", reps: "" }],
      },
    ],
  });
  const [creatingWorkout, setCreatingWorkout] = useState(false);

  const { user, logout } = useAuth();
  const { clients, loading, error, refresh } = useClients();
  const location = useLocation();
  const navigate = useNavigate();
  const trainerId = user?._id || user?.id;

  function getHeadingFromPath(pathname) {
    if (pathname.startsWith("/trainer/clients/add")) return "Add Client";
    if (pathname.startsWith("/trainer/clients")) return "All Clients";
    if (pathname.startsWith("/trainer/create-workout")) return "Create Workout";
    if (pathname.startsWith("/trainer/create-diet")) return "Create Diet";
    if (pathname.startsWith("/trainer/workouts")) return "All Workouts";
    if (pathname.startsWith("/trainer/templates")) return "All Diet Templates";
    return "";
  }

  const headingLabel = getHeadingFromPath(location.pathname);

  const pushToast = useCallback((type, message) => {
    const id = Date.now().toString();
    setToasts((s) => [...s, { id, type, message }]);
  }, []);

  useEffect(() => {
    if (!error) return;
    const serverMsg =
      error?.response?.data?.message || error?.message || "Failed to load clients";
    pushToast("error", serverMsg);
  }, [error, pushToast]);

  function removeToast(id) {
    setToasts((s) => s.filter((t) => t.id !== id));
  }

  const showAddClient = location.pathname.startsWith("/trainer/clients/add");
  const showCreateWorkout = location.pathname.startsWith("/trainer/create-workout");

  function closeAddClient() {
    navigate("/trainer/clients", { replace: true });
    setFormData({
      username: "",
      password: "",
      fullName: "",
      age: "",
      weight: "",
      height: "",
    });
  }

  async function handleCreateClient(e) {
    e?.preventDefault();
    if (!trainerId) {
      pushToast("error", "Trainer id missing. Please re-login.");
      return;
    }
    if (!formData.username || !formData.password) {
      pushToast("error", "Username and password are required.");
      return;
    }
    setCreating(true);
    try {
      await createClient(trainerId, {
        username: formData.username,
        password: formData.password,
        full_name: formData.fullName,
        age: formData.age ? Number(formData.age) : undefined,
        weight: formData.weight ? Number(formData.weight) : undefined,
        height: formData.height ? Number(formData.height) : undefined,
      });
      await refresh();
      pushToast("success", "Client created successfully.");
      closeAddClient();
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.msg ||
        err?.message ||
        "Failed to create client.";
      pushToast("error", msg);
    } finally {
      setCreating(false);
    }
  }

  function closeCreateWorkout() {
    navigate("/trainer/clients", { replace: true });
    setWorkoutForm({
      name: "",
      notes: "",
      exercises: [
        {
          exercise_name: "",
          sets: [{ weight: "", reps: "" }],
        },
      ],
    });
  }

  function updateExercise(index, updater) {
    setWorkoutForm((prev) => {
      const nextExercises = prev.exercises.map((ex, exIdx) =>
        exIdx === index ? updater(ex) : ex
      );
      return { ...prev, exercises: nextExercises };
    });
  }

  function addExercise() {
    setWorkoutForm((prev) => ({
      ...prev,
      exercises: [
        ...prev.exercises,
        { exercise_name: "", sets: [{ weight: "", reps: "" }] },
      ],
    }));
  }

  function removeExercise(index) {
    setWorkoutForm((prev) => {
      const next = prev.exercises.filter((_, idx) => idx !== index);
      return { ...prev, exercises: next.length ? next : prev.exercises };
    });
  }

  function addSet(exIndex) {
    updateExercise(exIndex, (ex) => ({
      ...ex,
      sets: [...ex.sets, { weight: "", reps: "" }],
    }));
  }

  function removeSet(exIndex, setIndex) {
    updateExercise(exIndex, (ex) => {
      const nextSets = ex.sets.filter((_, idx) => idx !== setIndex);
      return { ...ex, sets: nextSets.length ? nextSets : ex.sets };
    });
  }

  async function handleCreateWorkout(e) {
    e?.preventDefault();
    if (!trainerId) {
      pushToast("error", "Trainer id missing. Please re-login.");
      return;
    }
    if (!workoutForm.name.trim()) {
      pushToast("error", "Workout name is required.");
      return;
    }
    const missingExerciseName = workoutForm.exercises.some(
      (ex) => !ex.exercise_name.trim()
    );
    if (missingExerciseName) {
      pushToast("error", "Each exercise needs a name.");
      return;
    }

    setCreatingWorkout(true);
    try {
      const payload = {
        name: workoutForm.name,
        notes: workoutForm.notes,
        exercises: workoutForm.exercises.map((ex) => ({
          exercise_name: ex.exercise_name,
          planned_sets: ex.sets.length,
          planned_weights: ex.sets.map((s) =>
            s.weight ? Number(s.weight) : 0
          ),
          planned_reps: ex.sets.map((s) => (s.reps ? Number(s.reps) : 0)),
        })),
      };
      await createWorkout(trainerId, payload);
      pushToast("success", "Workout created successfully.");
      closeCreateWorkout();
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.response?.data?.msg ||
        err?.message ||
        "Failed to create workout.";
      pushToast("error", msg);
    } finally {
      setCreatingWorkout(false);
    }
  }

  async function handleSignOut() {
    try {
      await logout();
      navigate("/trainer-login", { replace: true });
    } catch (e) {
      pushToast("error", "Failed to sign out");
    }
  }

  return (
    <div className="min-h-screen flex relative bg-transparent">
      <Sidebar open={isMobileSidebarOpen} onClose={() => setIsMobileSidebarOpen(false)} />

      <div className="flex-1 relative">
        <div className="relative z-10 min-h-screen bg-[rgba(7,43,40,0.75)]">
          <Topbar
            username={user?.username || user?.name}
            onMenuToggle={() => setIsMobileSidebarOpen((s) => !s)}
            isMenuOpen={isMobileSidebarOpen}
            onSignOut={handleSignOut}
          />

          <main className="p-8">
            <div className="max-w-6xl mx-auto">
              <section aria-labelledby="clients-heading">
                <div className="flex items-center justify-between">
                  <h1 id="clients-heading" className="text-3xl font-semibold text-[#d7f7ec]">
                    {headingLabel}
                  </h1>
                  <div className="text-sm text-[#9bd8c4]">Total: {clients.length}</div>
                </div>

                <div className="mt-6">
                  <div className="w-full rounded-lg bg-[rgba(8,38,33,0.55)] border border-[rgba(16,185,129,0.12)] backdrop-blur-md">
                    <div
                      className="max-h-96 overflow-x-auto overflow-y-auto w-full
                [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
                    >
                      <table className="min-w-[720px] w-full table-fixed">
                        <thead>
                          <tr>
                            <th className="px-6 py-4 text-left w-1/2 text-[#15e38a] font-semibold whitespace-nowrap">
                              Client Name
                            </th>
                            <th className="px-6 py-4 text-left w-1/4 text-[#15e38a] font-semibold whitespace-nowrap">
                              Created At
                            </th>
                            <th className="px-6 py-4 text-left w-1/4 text-[#15e38a] font-semibold whitespace-nowrap">
                              Action
                            </th>
                          </tr>
                        </thead>

                        <tbody>
                          {loading ? (
                            <tr>
                              <td colSpan="3" className="p-6 text-[#9bd8c4]">
                                Loading…
                              </td>
                            </tr>
                          ) : clients.length === 0 ? (
                            <tr>
                              <td colSpan="3" className="p-6 text-[#9bd8c4]">
                                No clients found.
                              </td>
                            </tr>
                          ) : (
                            clients.map((c) => (
                              <tr key={c._id} className="border-t border-white/5">
                                <td className="px-6 py-4 text-[#d7f7ec] whitespace-nowrap">{c.full_name}</td>
                                <td className="px-6 py-4 text-[#9bd8c4] whitespace-nowrap">
                                  {new Date(c.createdAt ?? c.created_at).toLocaleDateString()}
                                </td>
                                <td className="px-6 py-4">
                                  <Link
                                    to={`/trainer/clients/${c._id}`}
                                    className="inline-block px-3 py-1 rounded bg-[#15e38a] text-black text-sm whitespace-nowrap"
                                  >
                                    View details
                                  </Link>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </section>
            </div>
          </main>
        </div>
      </div>

      {showAddClient && (
        <div className="fixed inset-0 z-40 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/70" onClick={closeAddClient} />
          <div className="relative z-50 w-full max-w-lg rounded-2xl border border-[rgba(16,185,129,0.2)] bg-[rgba(7,43,40,0.95)] p-8 shadow-2xl">
            <h2 className="text-2xl font-semibold text-[#d7f7ec] mb-4">Add Client</h2>
            <form className="space-y-4" onSubmit={handleCreateClient}>
              <div>
                <label className="block text-sm text-[#9bd8c4] mb-1">Username *</label>
                <input
                  className="w-full rounded-lg bg-[#052a28] border border-[#0f544f] px-4 py-2 text-[#d7f7ec] focus:outline-none focus:ring-2 focus:ring-[#15e38a]"
                  value={formData.username}
                  onChange={(e) => setFormData((prev) => ({ ...prev, username: e.target.value }))}
                  placeholder="client.username"
                />
              </div>
              <div>
                <label className="block text-sm text-[#9bd8c4] mb-1">Password *</label>
                <input
                  type="password"
                  className="w-full rounded-lg bg-[#052a28] border border-[#0f544f] px-4 py-2 text-[#d7f7ec] focus:outline-none focus:ring-2 focus:ring-[#15e38a]"
                  value={formData.password}
                  onChange={(e) => setFormData((prev) => ({ ...prev, password: e.target.value }))}
                  placeholder="Strong password"
                />
              </div>
              <div>
                <label className="block text-sm text-[#9bd8c4] mb-1">Full Name</label>
                <input
                  className="w-full rounded-lg bg-[#052a28] border border-[#0f544f] px-4 py-2 text-[#d7f7ec] focus:outline-none focus:ring-2 focus:ring-[#15e38a]"
                  value={formData.fullName}
                  onChange={(e) => setFormData((prev) => ({ ...prev, fullName: e.target.value }))}
                  placeholder="Client full name"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm text-[#9bd8c4] mb-1">Age</label>
                  <input
                    type="number"
                    min="0"
                    className="w-full rounded-lg bg-[#052a28] border border-[#0f544f] px-4 py-2 text-[#d7f7ec] focus:outline-none focus:ring-2 focus:ring-[#15e38a]"
                    value={formData.age}
                    onChange={(e) => setFormData((prev) => ({ ...prev, age: e.target.value }))}
                    placeholder="25"
                  />
                </div>
                <div>
                  <label className="block text-sm text-[#9bd8c4] mb-1">Weight (kg)</label>
                  <input
                    type="number"
                    min="0"
                    className="w-full rounded-lg bg-[#052a28] border border-[#0f544f] px-4 py-2 text-[#d7f7ec] focus:outline-none focus:ring-2 focus:ring-[#15e38a]"
                    value={formData.weight}
                    onChange={(e) => setFormData((prev) => ({ ...prev, weight: e.target.value }))}
                    placeholder="70"
                  />
                </div>
                <div>
                  <label className="block text-sm text-[#9bd8c4] mb-1">Height (cm)</label>
                  <input
                    type="number"
                    min="0"
                    className="w-full rounded-lg bg-[#052a28] border border-[#0f544f] px-4 py-2 text-[#d7f7ec] focus:outline-none focus:ring-2 focus:ring-[#15e38a]"
                    value={formData.height}
                    onChange={(e) => setFormData((prev) => ({ ...prev, height: e.target.value }))}
                    placeholder="175"
                  />
                </div>
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeAddClient}
                  className="px-4 py-2 rounded-lg border border-transparent text-sm text-[#9bd8c4] hover:text-white"
                  disabled={creating}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#15e38a] text-black font-semibold hover:bg-[#12c977] disabled:opacity-60 disabled:cursor-not-allowed"
                  disabled={creating}
                >
                  {creating ? "Creating..." : "Create"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {showCreateWorkout && (
        <div className="fixed inset-0 z-40 flex items-center justify-center px-4">
          <div className="absolute inset-0 bg-black/70" onClick={closeCreateWorkout} />
          <div className="relative z-50 w-full max-w-3xl rounded-2xl border border-[rgba(16,185,129,0.2)] bg-[rgba(7,43,40,0.95)] p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
            <h2 className="text-2xl font-semibold text-[#d7f7ec] mb-4">Create Workout</h2>
            <form className="space-y-6" onSubmit={handleCreateWorkout}>
              <div>
                <label className="block text-sm text-[#9bd8c4] mb-1">Workout Name *</label>
                <input
                  className="w-full rounded-lg bg-[#052a28] border border-[#0f544f] px-4 py-2 text-[#d7f7ec] focus:outline-none focus:ring-2 focus:ring-[#15e38a]"
                  value={workoutForm.name}
                  onChange={(e) => setWorkoutForm((prev) => ({ ...prev, name: e.target.value }))}
                  placeholder="Full-body routine"
                />
              </div>
              <div>
                <label className="block text-sm text-[#9bd8c4] mb-1">Notes</label>
                <textarea
                  className="w-full rounded-lg bg-[#052a28] border border-[#0f544f] px-4 py-2 text-[#d7f7ec] focus:outline-none focus:ring-2 focus:ring-[#15e38a] min-h-[90px]"
                  value={workoutForm.notes}
                  onChange={(e) => setWorkoutForm((prev) => ({ ...prev, notes: e.target.value }))}
                  placeholder="Any cues or reminders"
                />
              </div>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-semibold text-[#d7f7ec]">Exercises</h3>
                  <button
                    type="button"
                    onClick={addExercise}
                    className="px-4 py-2 rounded-lg border border-[#15e38a] text-[#15e38a] hover:bg-[#15e38a]/10 text-sm"
                  >
                    + Add Exercise
                  </button>
                </div>
                {workoutForm.exercises.map((exercise, exIdx) => (
                  <div key={exIdx} className="rounded-xl border border-[#0f544f] p-4 bg-[#052a28]/60 space-y-4">
                    <div className="flex items-center gap-3">
                      <input
                        className="flex-1 rounded-lg bg-transparent border border-[#0f544f] px-4 py-2 text-[#d7f7ec] focus:outline-none focus:ring-2 focus:ring-[#15e38a]"
                        value={exercise.exercise_name}
                        onChange={(e) =>
                          updateExercise(exIdx, (ex) => ({ ...ex, exercise_name: e.target.value }))
                        }
                        placeholder="Exercise name (e.g., Deadlift)"
                      />
                      {workoutForm.exercises.length > 1 && (
                        <button
                          type="button"
                          onClick={() => removeExercise(exIdx)}
                          className="text-sm text-rose-400 hover:text-rose-300"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                    <div className="space-y-3">
                      <div className="text-sm text-[#9bd8c4]">Sets (weight & reps)</div>
                      {exercise.sets.map((set, setIdx) => (
                        <div key={setIdx} className="grid grid-cols-[1fr_1fr_auto] gap-3 items-center">
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-[#9bd8c4] whitespace-nowrap">
                              Set {setIdx + 1}
                            </span>
                            <input
                              type="number"
                              min="0"
                              className="flex-1 rounded-lg bg-transparent border border-[#0f544f] px-3 py-2 text-[#d7f7ec] focus:outline-none focus:ring-2 focus:ring-[#15e38a]"
                              value={set.weight}
                              onChange={(e) =>
                                updateExercise(exIdx, (ex) => {
                                  const nextSets = ex.sets.map((s, idx) =>
                                    idx === setIdx ? { ...s, weight: e.target.value } : s
                                  );
                                  return { ...ex, sets: nextSets };
                                })
                              }
                              placeholder="Weight (kg)"
                            />
                          </div>
                          <input
                            type="number"
                            min="0"
                            className="rounded-lg bg-transparent border border-[#0f544f] px-3 py-2 text-[#d7f7ec] focus:outline-none focus:ring-2 focus:ring-[#15e38a]"
                            value={set.reps}
                            onChange={(e) =>
                              updateExercise(exIdx, (ex) => {
                                const nextSets = ex.sets.map((s, idx) =>
                                  idx === setIdx ? { ...s, reps: e.target.value } : s
                                );
                                return { ...ex, sets: nextSets };
                              })
                            }
                            placeholder="Reps"
                          />
                          {exercise.sets.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeSet(exIdx, setIdx)}
                              className="text-xs text-rose-400 hover:text-rose-300"
                            >
                              Remove
                            </button>
                          )}
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={() => addSet(exIdx)}
                        className="text-sm text-[#15e38a] hover:text-[#12c977]"
                      >
                        + Add Set
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={closeCreateWorkout}
                  className="px-4 py-2 rounded-lg border border-transparent text-sm text-[#9bd8c4] hover:text-white"
                  disabled={creatingWorkout}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#15e38a] text-black font-semibold hover:bg-[#12c977] disabled:opacity-60 disabled:cursor-not-allowed"
                  disabled={creatingWorkout}
                >
                  {creatingWorkout ? "Saving..." : "Save Workout"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="fixed right-6 bottom-6 flex flex-col gap-3 z-50">
        {toasts.map((t) => (
          <Toast key={t.id} id={t.id} type={t.type} message={t.message} onClose={() => removeToast(t.id)} />
        ))}
      </div>
    </div>
  );
}
