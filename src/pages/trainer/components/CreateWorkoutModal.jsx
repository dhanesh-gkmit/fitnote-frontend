// src/pages/trainer/components/CreateWorkoutModal.jsx
import React from "react";

export default function CreateWorkoutModal({
  open,
  form,
  creating,
  onClose,
  onFormChange,
  onExerciseNameChange,
  onSetFieldChange,
  onAddExercise,
  onRemoveExercise,
  onAddSet,
  onRemoveSet,
  onSubmit,
  title = "Create Workout",
  submitLabel = "Save Workout",
}) {
  if (!open) return null;
  if (!form) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center px-4 py-4">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="relative z-50 w-full max-w-3xl rounded-2xl border border-white/10 bg-[#020c0b]/95 p-4 sm:p-6 md:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl sm:text-2xl font-semibold text-[#d7f7ec] mb-4">
          {title}
        </h2>
        <form className="space-y-6" onSubmit={onSubmit}>
          <div>
            <label className="block text-sm text-[#9bd8c4] mb-1">
              Workout Name *
            </label>
            <input
              className="w-full rounded-lg bg-[#052a28] border border-[#0f544f] px-4 py-2 text-[#d7f7ec] focus:outline-none focus:ring-2 focus:ring-[#15e38a]"
              value={form.name}
              onChange={(e) => onFormChange("name", e.target.value)}
              placeholder="Full-body routine"
            />
          </div>
          <div>
            <label className="block text-sm text-[#9bd8c4] mb-1">Notes</label>
            <textarea
              className="w-full rounded-lg bg-[#052a28] border border-[#0f544f] px-4 py-2 text-[#d7f7ec] focus:outline-none focus:ring-2 focus:ring-[#15e38a] min-h-[90px]"
              value={form.notes}
              onChange={(e) => onFormChange("notes", e.target.value)}
              placeholder="Any cues or reminders"
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-[#d7f7ec]">
                Exercises
              </h3>
              <button
                type="button"
                onClick={onAddExercise}
                className="px-4 py-2 rounded-lg border border-[#15e38a] text-[#15e38a] hover:bg-[#15e38a]/10 text-sm"
              >
                + Add Exercise
              </button>
            </div>

            {form.exercises.map((exercise, exIdx) => (
              <div
                key={exIdx}
                className="rounded-xl border border-[#0f544f] p-4 bg-[#052a28]/60 space-y-4"
              >
                <div className="flex items-center gap-3">
                  <input
                    className="flex-1 rounded-lg bg-transparent border border-[#0f544f] px-4 py-2 text-[#d7f7ec] focus:outline-none focus:ring-2 focus:ring-[#15e38a]"
                    value={exercise.exercise_name}
                    onChange={(e) =>
                      onExerciseNameChange(exIdx, e.target.value)
                    }
                    placeholder="Exercise name (e.g., Deadlift)"
                  />
                  {form.exercises.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onRemoveExercise(exIdx)}
                      className="text-sm text-rose-400 hover:text-rose-300"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="text-sm text-[#9bd8c4]">
                    Sets (weight & reps)
                  </div>
                  {exercise.sets.map((set, setIdx) => (
                    <div
                      key={setIdx}
                      className="grid sm:rid-cols-[1fr_auto] sm:grid-cols-[1fr_1fr_auto] gap-3 items-center"
                    >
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
                            onSetFieldChange(
                              exIdx,
                              setIdx,
                              "weight",
                              e.target.value
                            )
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
                          onSetFieldChange(
                            exIdx,
                            setIdx,
                            "reps",
                            e.target.value
                          )
                        }
                        placeholder="Reps"
                      />
                      {exercise.sets.length > 1 && (
                        <button
                          type="button"
                          onClick={() => onRemoveSet(exIdx, setIdx)}
                          className="text-xs text-rose-400 hover:text-rose-300"
                        >
                          Remove
                        </button>
                      )}
                    </div>
                  ))}
                  <button
                    type="button"
                    onClick={() => onAddSet(exIdx)}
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
              onClick={onClose}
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
              {creating ? "Saving..." : submitLabel}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
