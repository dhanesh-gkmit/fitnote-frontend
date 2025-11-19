// src/pages/client/ClientDashboard.jsx
import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import ClientSidebar from "../../components/ClientSidebar";
import Topbar from "../../components/Topbar";
import Toast from "../../components/Toast";
import { useAuth } from "../../context/AuthContext";
import { fetchAssignedWorkouts, fetchAssignedDiets, fetchPastWorkouts } from "../../services/clientDataService";

export default function ClientDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const clientId = user?._id || user?.id;

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [toasts, setToasts] = useState([]);

  const [assignedWorkouts, setAssignedWorkouts] = useState([]);
  const [assignedWorkoutsLoading, setAssignedWorkoutsLoading] = useState(true);

  const [assignedDiets, setAssignedDiets] = useState([]);
  const [assignedDietsLoading, setAssignedDietsLoading] = useState(true);

  const [pastWorkouts, setPastWorkouts] = useState([]);
  const [pastWorkoutsLoading, setPastWorkoutsLoading] = useState(true);

  const pushToast = useToastSetter(setToasts);

  const loadAssignedWorkouts = useCallback(async () => {
    if (!clientId) return;
    setAssignedWorkoutsLoading(true);
    try {
      const res = await fetchAssignedWorkouts(clientId);
      // adapt property access to your API shape (workouts / data / items)
      setAssignedWorkouts(Array.isArray(res?.workouts) ? res.workouts : res?.data ?? []);
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || "Failed to load assigned workouts.";
      pushToast("error", msg);
    } finally {
      setAssignedWorkoutsLoading(false);
    }
  }, [clientId, pushToast]);

  const loadAssignedDiets = useCallback(async () => {
    if (!clientId) return;
    setAssignedDietsLoading(true);
    try {
      const res = await fetchAssignedDiets(clientId);
      setAssignedDiets(Array.isArray(res?.diets) ? res.diets : res?.data ?? []);
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || "Failed to load assigned diets.";
      pushToast("error", msg);
    } finally {
      setAssignedDietsLoading(false);
    }
  }, [clientId, pushToast]);

  const loadPastWorkouts = useCallback(async () => {
    if (!clientId) return;
    setPastWorkoutsLoading(true);
    try {
      const res = await fetchPastWorkouts(clientId);
      setPastWorkouts(Array.isArray(res?.history) ? res.history : res?.data ?? []);
    } catch (err) {
      const msg = err?.response?.data?.message || err?.message || "Failed to load past workouts.";
      pushToast("error", msg);
    } finally {
      setPastWorkoutsLoading(false);
    }
  }, [clientId, pushToast]);

  useEffect(() => {
    if (!clientId) return;
    loadAssignedWorkouts();
    loadAssignedDiets();
    loadPastWorkouts();
  }, [clientId, loadAssignedWorkouts, loadAssignedDiets, loadPastWorkouts]);

  async function handleSignOut() {
    try {
      await logout();
      // change route if your client login route differs
      navigate("/client-login", { replace: true });
    } catch (err) {
      pushToast("error", "Failed to sign out");
    }
  }

  return (
    <div className="min-h-screen flex bg-transparent">
      <ClientSidebar open={isMobileSidebarOpen} onClose={() => setIsMobileSidebarOpen(false)} />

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
            <div className="max-w-7xl mx-auto space-y-6 sm:space-y-8">
              <SectionWrapper title="Assigned Workouts" loading={assignedWorkoutsLoading}>
                <AssignedWorkoutsSection workouts={assignedWorkouts} />
              </SectionWrapper>

              <SectionWrapper title="Assigned Diet Schedule" loading={assignedDietsLoading}>
                <AssignedDietsSection diets={assignedDiets} />
              </SectionWrapper>

              <SectionWrapper title="Past Workouts" loading={pastWorkoutsLoading}>
                <PastWorkoutsSection history={pastWorkouts} />
              </SectionWrapper>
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
            onClose={() => setToasts((prev) => prev.filter((t) => t.id !== toast.id))}
          />
        ))}
      </div>
    </div>
  );
}

/* small components (same as trainer style) */
function SectionWrapper({ title, loading, children }) {
  return (
    <section className="bg-black/30 border border-white/10 rounded-2xl p-4 sm:p-6">
      <h2 className="text-lg sm:text-xl font-semibold mb-4">{title}</h2>
      {loading ? <div className="text-sm text-[#9bd8c4]">Loading...</div> : <div>{children}</div>}
    </section>
  );
}

function AssignedWorkoutsSection({ workouts = [] }) {
  if (!workouts.length) return <div className="text-sm text-white/70">No assigned workouts.</div>;
  return (
    <ul className="space-y-3">
      {workouts.map((w) => (
        <li key={w._id || w.id} className="p-3 sm:p-4 bg-white/5 rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-4">
          <div className="flex-1 min-w-0">
            <div className="font-medium break-words">{w.name}</div>
            <div className="text-xs text-white/60 break-words">{w.notes || w.description}</div>
          </div>
          <div className="text-xs text-white/60 whitespace-nowrap">Assigned: {w.assignedOn || w.assigned_on || w.date}</div>
        </li>
      ))}
    </ul>
  );
}

function AssignedDietsSection({ diets = [] }) {
  if (!diets.length) return <div className="text-sm text-white/70">No assigned diet schedules.</div>;
  return (
    <ul className="space-y-3">
      {diets.map((d) => (
        <li key={d._id || d.id} className="p-3 sm:p-4 bg-white/5 rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-4">
          <div className="flex-1 min-w-0">
            <div className="font-medium break-words">{d.name}</div>
            <div className="text-xs text-white/60 break-words">{d.goal}</div>
          </div>
          <div className="text-xs text-white/60 whitespace-nowrap">Assigned: {d.assignedOn || d.assigned_on || d.date}</div>
        </li>
      ))}
    </ul>
  );
}

function PastWorkoutsSection({ history = [] }) {
  if (!history.length) return <div className="text-sm text-white/70">No past workouts recorded.</div>;
  return (
    <ul className="space-y-3">
      {history.map((h) => (
        <li key={h._id || h.id} className="p-3 sm:p-4 bg-white/5 rounded-lg flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-4">
          <div className="flex-1 min-w-0">
            <div className="font-medium break-words">{h.name}</div>
            <div className="text-xs text-white/60">{h.date}</div>
          </div>
          <div className={`text-xs whitespace-nowrap ${h.status === "completed" ? "text-green-300" : "text-yellow-300"}`}>{h.status}</div>
        </li>
      ))}
    </ul>
  );
}

/* toast helper */
function useToastSetter(setter) {
  return React.useCallback(
    (type, message) =>
      setter((prev) => [
        ...prev,
        {
          id: `${Date.now()}-${Math.random()}`,
          type,
          message,
        },
      ]),
    [setter]
  );
}
