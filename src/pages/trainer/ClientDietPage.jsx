// src/pages/trainer/ClientDietPage.jsx
import React, { useEffect, useState, useCallback } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getSingleClient, removeClientFromSchedule } from "../../services/clientService";
import ClientInfoCard from "./components/ClientInfoCard";
import Toast from "../../components/Toast";
import Sidebar from "../../components/Sidebar";
import Topbar from "../../components/Topbar";

export default function ClientDietPage() {
  const { clientId } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const trainerId = user?._id || user?.id;

  const [client, setClient] = useState(null);
  const [diet, setDiet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);
  const [removing, setRemoving] = useState(false);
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
      setDiet(data.diet);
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

  const handleRemoveDiet = async () => {
    if (!trainerId || !clientId || !diet?._id) return;
    if (!confirm("Are you sure you want to remove this diet assignment?")) return;

    setRemoving(true);
    try {
      await removeClientFromSchedule(trainerId, diet._id, clientId);
      pushToast("success", "Diet removed successfully.");
      await loadClientData();
    } catch (err) {
      const msg = err?.response?.data?.message || err?.response?.data?.msg || err?.message || "Failed to remove diet.";
      pushToast("error", msg);
    } finally {
      setRemoving(false);
    }
  };

  const handleSignOut = async () => {
    try {
      navigate("/trainer-login", { replace: true });
    } catch (err) {
      pushToast("error", "Failed to sign out");
    }
  };

  if (loading) {
    return (
      <div className="max-h-[75vh] overflow-y-auto flex bg-transparent">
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
                <h1 className="text-2xl sm:text-3xl font-semibold text-[#d7f7ec]">Client Diet</h1>
              </div>

              <ClientInfoCard client={client} />

              {!diet ? (
                <div className="rounded-2xl border border-white/10 bg-black/45 backdrop-blur-lg p-4 sm:p-6">
                  <p className="text-[#9bd8c4]">No diet assigned to this client.</p>
                </div>
              ) : (
                <div className="rounded-2xl border border-white/10 bg-black/45 backdrop-blur-lg p-4 sm:p-6 space-y-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <h2 className="text-xl sm:text-2xl font-semibold text-[#d7f7ec] break-words">{diet.name}</h2>
                      {diet.goal && (
                        <p className="text-sm text-[#9bd8c4] mt-1 whitespace-pre-line break-words">{diet.goal}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={handleRemoveDiet}
                      disabled={removing}
                      className="w-full sm:w-auto px-3 sm:px-4 py-2 rounded-lg border border-[#f87171] text-[#f87171] hover:bg-[#f87171]/10 text-xs sm:text-sm font-medium disabled:opacity-50 whitespace-nowrap"
                    >
                      {removing ? "Removing…" : "Remove"}
                    </button>
                  </div>

                  {Array.isArray(diet.items) && diet.items.length > 0 ? (
                    <div className="overflow-x-auto -mx-4 sm:mx-0">
                      <table className="min-w-full text-xs sm:text-sm text-[#d7f7ec] border-t border-white/5">
                        <thead>
                          <tr className="text-[#15e38a]">
                            <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold">Meal</th>
                            <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold">Quantity</th>
                            <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold">Timing</th>
                            <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold hidden sm:table-cell">Notes</th>
                          </tr>
                        </thead>
                        <tbody>
                          {diet.items.map((item) => (
                            <tr key={item._id || `${diet._id}-${item.mealName}`}>
                              <td className="px-2 sm:px-4 py-2 sm:py-3 align-top break-words">{item.mealName || item.meal_name}</td>
                              <td className="px-2 sm:px-4 py-2 sm:py-3 align-top break-words">{item.quantity || "—"}</td>
                              <td className="px-2 sm:px-4 py-2 sm:py-3 align-top break-words">{item.timing || "—"}</td>
                              <td className="px-2 sm:px-4 py-2 sm:py-3 align-top text-[#9bd8c4] hidden sm:table-cell break-words">{item.notes || "—"}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ) : (
                    <div className="px-2 py-3 text-sm text-[#9bd8c4]">No meals added yet.</div>
                  )}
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

