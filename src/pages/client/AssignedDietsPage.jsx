import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import ClientSidebar from "../../components/ClientSidebar";
import Topbar from "../../components/Topbar";
import Toast from "../../components/Toast";
import { useAuth } from "../../context/AuthContext";
import { fetchAssignedDiets } from "../../services/clientDataService";

export default function AssignedDietsPage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const clientId = user?._id || user?.id;

  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [toasts, setToasts] = useState([]);
  const [assignedDiets, setAssignedDiets] = useState([]);
  const [loading, setLoading] = useState(true);

  const pushToast = useCallback((type, message) => {
    setToasts((prev) => [
      ...prev,
      { id: `${Date.now()}-${Math.random()}`, type, message },
    ]);
  }, []);

  const loadAssignedDiets = useCallback(async () => {
    if (!clientId) return;
    setLoading(true);
    try {
      const res = await fetchAssignedDiets(clientId);
      setAssignedDiets(Array.isArray(res?.diets) ? res.diets : []);
    } catch (err) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to load assigned diets.";
      pushToast("error", msg);
    } finally {
      setLoading(false);
    }
  }, [clientId, pushToast]);

  useEffect(() => {
    loadAssignedDiets();
  }, [loadAssignedDiets]);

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
                Assigned Diet Schedule
              </h1>

              {loading ? (
                <div className="text-white/70">Loading...</div>
              ) : assignedDiets.length === 0 ? (
                <div className="text-center text-white/70 py-12">
                  No assigned diet schedule found.
                </div>
              ) : (
                <div className="space-y-4 sm:space-y-6">
                  {assignedDiets.map((diet) => (
                    <div
                      key={diet._id}
                      className="bg-black/30 border border-white/10 rounded-2xl p-4 sm:p-6"
                    >
                      <div className="mb-4 sm:mb-6">
                        <h2 className="text-xl sm:text-2xl font-semibold text-[#d7f7ec] mb-2 break-words">
                          {diet.name}
                        </h2>
                        {diet.goal && (
                          <p className="text-[#9bd8c4] text-sm break-words">
                            Goal: {diet.goal}
                          </p>
                        )}
                      </div>

                      {diet.items && diet.items.length > 0 ? (
                        <div className="overflow-x-auto -mx-4 sm:mx-0">
                          <table className="w-full border-collapse text-xs sm:text-sm">
                            <thead>
                              <tr className="bg-white/5">
                                <th className="border border-white/10 px-2 sm:px-4 py-2 sm:py-3 text-left text-[#d7f7ec] font-semibold">
                                  Meal Name
                                </th>
                                <th className="border border-white/10 px-2 sm:px-4 py-2 sm:py-3 text-left text-[#d7f7ec] font-semibold">
                                  Quantity
                                </th>
                                <th className="border border-white/10 px-2 sm:px-4 py-2 sm:py-3 text-left text-[#d7f7ec] font-semibold">
                                  Timing
                                </th>
                                <th className="border border-white/10 px-2 sm:px-4 py-2 sm:py-3 text-left text-[#d7f7ec] font-semibold hidden sm:table-cell">
                                  Notes
                                </th>
                              </tr>
                            </thead>
                            <tbody>
                              {diet.items.map((item, idx) => (
                                <tr key={idx} className="hover:bg-white/5">
                                  <td className="border border-white/10 px-2 sm:px-4 py-2 sm:py-3 text-[#d7f7ec] break-words">
                                    {item.mealName || item.meal_name || "-"}
                                  </td>
                                  <td className="border border-white/10 px-2 sm:px-4 py-2 sm:py-3 text-[#9bd8c4] break-words">
                                    {item.quantity || "-"}
                                  </td>
                                  <td className="border border-white/10 px-2 sm:px-4 py-2 sm:py-3 text-[#9bd8c4] break-words">
                                    {item.timing || "-"}
                                  </td>
                                  <td className="border border-white/10 px-2 sm:px-4 py-2 sm:py-3 text-[#9bd8c4] text-sm hidden sm:table-cell break-words">
                                    {item.notes || "-"}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      ) : (
                        <div className="text-center text-white/70 py-8">
                          No meal items in this diet schedule.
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
