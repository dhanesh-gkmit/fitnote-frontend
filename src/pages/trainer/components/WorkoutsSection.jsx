import React from "react";

export default function WorkoutsSection({
  headingLabel,
  workouts = [],
  workoutsLoading,
  onAssign,
  onDelete,
  onEdit,
}) {
  return (
    <section aria-labelledby="workouts-heading">
      <div className="flex items-center justify-between">
        <h1 id="workouts-heading" className="text-3xl font-semibold text-[#d7f7ec]">
          {headingLabel || "All Workouts"}
        </h1>
        <div className="text-sm text-[#9bd8c4]">Total: {workouts.length}</div>
      </div>

      <div className="mt-6 space-y-5 max-h-[75vh] overflow-y-auto">
        {workoutsLoading ? (
          <div className="p-6 text-center text-[#9bd8c4]">Loading workouts…</div>
        ) : workouts.length === 0 ? (
          <div className="p-6 text-center text-[#9bd8c4]">No workouts created yet.</div>
        ) : (
          workouts.map((workout) => (
            <div
              key={workout._id}
              className="rounded-2xl border border-white/10 bg-black/45 backdrop-blur-lg p-6 shadow-lg space-y-4"
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div>
                  <h3 className="text-2xl font-semibold text-[#d7f7ec]">{workout.name}</h3>
                  {workout.notes && (
                    <p className="text-sm text-[#9bd8c4] mt-1 whitespace-pre-line">{workout.notes}</p>
                  )}
                </div>
                <div className="flex gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => onAssign?.(workout)}
                    className="self-start rounded-lg bg-[#15e38a] px-4 py-2 text-sm font-semibold text-black hover:bg-[#12c977]"
                  >
                    Assign to client
                  </button>
                  <button
                    type="button"
                    onClick={() => onEdit?.(workout)}
                    className="self-start rounded-lg border border-[#4ade80] px-4 py-2 text-sm font-semibold text-[#4ade80] hover:bg-[#4ade80]/10"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete?.(workout._id)}
                    className="self-start rounded-lg border border-[#f87171] px-4 py-2 text-sm font-semibold text-[#f87171] hover:bg-[#f87171]/10"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                {Array.isArray(workout.exercises) && workout.exercises.length > 0 ? (
                  <table className="min-w-full text-sm text-[#d7f7ec] border-t border-white/5">
                    <thead>
                      <tr className="text-[#15e38a]">
                        <th className="px-4 py-3 text-left font-semibold">Exercise</th>
                        <th className="px-4 py-3 text-left font-semibold">Sets</th>
                        <th className="px-4 py-3 text-left font-semibold">Weight × Reps</th>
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
                            <td className="px-4 py-3 align-top">{exercise.exercise_name}</td>
                            <td className="px-4 py-3 align-top">{displayedSets ?? "—"}</td>
                            <td className="px-4 py-3 align-top">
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
                ) : (
                  <div className="px-2 py-3 text-sm text-[#9bd8c4]">No exercises added yet.</div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
