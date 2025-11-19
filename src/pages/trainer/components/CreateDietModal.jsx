// src/pages/trainer/components/CreateDietModal.jsx
import React from "react";

export default function CreateDietModal({
  open,
  form,
  creating,
  onClose,
  onFormChange,
  onMealChange,
  onAddMeal,
  onRemoveMeal,
  onSubmit,
  title = "Create Diet Schedule",
  submitLabel = "Save Diet",
}) {
  if (!open || !form) return null;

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
              Diet Schedule Name *
            </label>
            <input
              className="w-full rounded-lg bg-[#052a28] border border-[#0f544f] px-4 py-2 text-[#d7f7ec] focus:outline-none focus:ring-2 focus:ring-[#15e38a]"
              value={form.name}
              onChange={(e) => onFormChange("name", e.target.value)}
              placeholder="Lean Muscle Plan"
            />
          </div>
          <div>
            <label className="block text-sm text-[#9bd8c4] mb-1">Goal</label>
            <textarea
              className="w-full rounded-lg bg-[#052a28] border border-[#0f544f] px-4 py-2 text-[#d7f7ec] focus:outline-none focus:ring-2 focus:ring-[#15e38a] min-h-[80px]"
              value={form.goal}
              onChange={(e) => onFormChange("goal", e.target.value)}
              placeholder="Describe the focus or macro targets"
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-xl font-semibold text-[#d7f7ec]">Meals</h3>
              <button
                type="button"
                onClick={onAddMeal}
                className="px-4 py-2 rounded-lg border border-[#15e38a] text-[#15e38a] hover:bg-[#15e38a]/10 text-sm"
              >
                + Add Meal
              </button>
            </div>

            {form.meals.map((meal, mealIdx) => (
              <div
                key={mealIdx}
                className="rounded-xl border border-[#0f544f] p-4 bg-[#052a28]/60 space-y-4"
              >
                <div className="flex items-center gap-3">
                  <input
                    className="flex-1 rounded-lg bg-transparent border border-[#0f544f] px-4 py-2 text-[#d7f7ec] focus:outline-none focus:ring-2 focus:ring-[#15e38a]"
                    value={meal.mealName}
                    onChange={(e) =>
                      onMealChange(mealIdx, "mealName", e.target.value)
                    }
                    placeholder="Meal name (e.g., Breakfast)"
                  />
                  {form.meals.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onRemoveMeal(mealIdx)}
                      className="text-sm text-rose-400 hover:text-rose-300"
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs text-[#9bd8c4] mb-1">
                      Quantity / Portion
                    </label>
                    <input
                      className="w-full rounded-lg bg-transparent border border-[#0f544f] px-3 py-2 text-[#d7f7ec] focus:outline-none focus:ring-2 focus:ring-[#15e38a]"
                      value={meal.quantity}
                      onChange={(e) =>
                        onMealChange(mealIdx, "quantity", e.target.value)
                      }
                      placeholder="e.g., 60g oats"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#9bd8c4] mb-1">
                      Timing
                    </label>
                    <div className="relative">
                      <input
                        type="time"
                        className="w-full appearance-none rounded-lg bg-[#052a28] border border-[#0f544f] px-3 py-2 text-[#d7f7ec] focus:outline-none focus:ring-2 focus:ring-[#15e38a]"
                        value={meal.timing}
                        onChange={(e) =>
                          onMealChange(mealIdx, "timing", e.target.value)
                        }
                      />
                      <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-[#15e38a]">
                        🕒
                      </span>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs text-[#9bd8c4] mb-1">
                      Additional notes
                    </label>
                    <input
                      className="w-full rounded-lg bg-transparent border border-[#0f544f] px-3 py-2 text-[#d7f7ec] focus:outline-none focus:ring-2 focus:ring-[#15e38a]"
                      value={meal.notes}
                      onChange={(e) =>
                        onMealChange(mealIdx, "notes", e.target.value)
                      }
                      placeholder="Optional notes"
                    />
                  </div>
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
