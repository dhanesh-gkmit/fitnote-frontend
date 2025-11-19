import React from "react";

export default function AssignWorkoutModal({
  modal,
  assigningClientId,
  onClose,
  onSelectDay,
  onAssign,
}) {
  if (!modal.open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-4">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="relative z-50 w-full max-w-4xl rounded-2xl border border-white/10 bg-[#020c0b]/95 p-4 sm:p-6 md:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex-1 min-w-0">
            <h2 className="text-xl sm:text-2xl font-semibold text-[#d7f7ec] break-words">
              Assign workout: {modal.workout?.name}
            </h2>
            {modal.workout?.notes && (
              <p className="text-sm text-[#9bd8c4] mt-1 break-words">
                {modal.workout.notes}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-sm text-[#9bd8c4] hover:text-white whitespace-nowrap"
          >
            Close
          </button>
        </div>

        <div className="mt-6 space-y-4">
          {modal.loading ? (
            <div className="p-6 text-center text-[#9bd8c4]">
              Loading clients…
            </div>
          ) : modal.clients.length === 0 ? (
            <div className="p-6 text-center text-[#9bd8c4]">
              No clients available for assignment.
            </div>
          ) : (
            modal.clients.map((client) => {
              const availableDays = client.availableDays || [];
              const selectedDay = modal.selections[client._id] || "";
              return (
                <div
                  key={client._id}
                  className="rounded-xl border border-[#0f544f] bg-[#052a28]/60 p-3 sm:p-4 flex flex-col gap-3 md:flex-row md:items-center"
                >
                  <div className="flex-1 min-w-0">
                    <p className="text-[#d7f7ec] font-semibold break-words">
                      {client.full_name}
                    </p>
                    {client.alreadyAssigned ? (
                      <p className="text-xs text-[#f87171]">
                        Workout already assigned
                      </p>
                    ) : availableDays.length === 0 ? (
                      <p className="text-xs text-[#fbbf24]">
                        No free days available for this client.
                      </p>
                    ) : (
                      <p className="text-xs text-[#9bd8c4]">
                        Select a day to schedule
                      </p>
                    )}
                  </div>

                  {!client.alreadyAssigned && availableDays.length > 0 && (
                    <>
                      <select
                        className="rounded-lg bg-transparent border border-[#0f544f] px-3 py-2 text-sm text-[#d7f7ec] focus:outline-none focus:ring-2 focus:ring-[#15e38a]"
                        value={selectedDay}
                        onChange={(e) =>
                          onSelectDay(client._id, e.target.value)
                        }
                      >
                        {availableDays.map((day) => (
                          <option
                            key={day}
                            value={day}
                            className="bg-[#04302d] text-black"
                          >
                            {day}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        className="rounded-lg bg-[#15e38a] px-4 py-2 text-sm font-semibold text-black hover:bg-[#12c977] disabled:opacity-50"
                        onClick={() => onAssign(client._id)}
                        disabled={assigningClientId === client._id}
                      >
                        {assigningClientId === client._id
                          ? "Assigning…"
                          : "Assign"}
                      </button>
                    </>
                  )}
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
