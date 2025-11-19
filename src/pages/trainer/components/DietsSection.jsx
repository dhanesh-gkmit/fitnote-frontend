// src/pages/trainer/components/DietsSection.jsx
import React from "react";

export default function DietsSection({
  headingLabel,
  diets = [],
  dietsLoading,
  onAssign,
  onEdit,
  onDelete,
}) {
  return (
    <section aria-labelledby="diets-heading">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 sm:gap-0">
        <h1
          id="diets-heading"
          className="text-2xl sm:text-3xl font-semibold text-[#d7f7ec]"
        >
          {headingLabel || "All Diets"}
        </h1>
        <div className="text-sm text-[#9bd8c4]">Total: {diets.length}</div>
      </div>

      <div className="mt-6 space-y-4 sm:space-y-5 max-h-[75vh] overflow-y-auto">
        {dietsLoading ? (
          <div className="p-6 text-center text-[#9bd8c4]">Loading diets…</div>
        ) : diets.length === 0 ? (
          <div className="p-6 text-center text-[#9bd8c4]">
            No diets created yet.
          </div>
        ) : (
          diets.map((diet) => (
            <div
              key={diet._id}
              className="rounded-2xl border border-white/10 bg-black/45 backdrop-blur-lg p-4 sm:p-6 shadow-lg space-y-4"
            >
              <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                <div className="flex-1 min-w-0">
                  <h3 className="text-xl sm:text-2xl font-semibold text-[#d7f7ec] break-words">
                    {diet.name}
                  </h3>
                  {diet.goal && (
                    <p className="text-sm text-[#9bd8c4] mt-1 whitespace-pre-line break-words">
                      {diet.goal}
                    </p>
                  )}
                </div>
                <div className="flex gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => onAssign?.(diet)}
                    className="flex-1 sm:flex-none rounded-lg bg-[#15e38a] px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-black hover:bg-[#12c977] whitespace-nowrap"
                  >
                    Assign
                  </button>
                  <button
                    type="button"
                    onClick={() => onEdit?.(diet)}
                    className="flex-1 sm:flex-none rounded-lg border border-[#4ade80] px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-[#4ade80] hover:bg-[#4ade80]/10 whitespace-nowrap"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete?.(diet)}
                    className="flex-1 sm:flex-none rounded-lg border border-red-400 px-3 sm:px-4 py-2 text-xs sm:text-sm font-semibold text-red-400 hover:bg-red-400/10 whitespace-nowrap"
                  >
                    Delete
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto -mx-4 sm:mx-0">
                {Array.isArray(diet.items) && diet.items.length > 0 ? (
                  <table className="min-w-full text-xs sm:text-sm text-[#d7f7ec] border-t border-white/5">
                    <thead>
                      <tr className="text-[#15e38a]">
                        <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold">
                          Meal
                        </th>
                        <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold">
                          Quantity
                        </th>
                        <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold">
                          Timing
                        </th>
                        <th className="px-2 sm:px-4 py-2 sm:py-3 text-left font-semibold hidden sm:table-cell">
                          Notes
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {diet.items.map((item) => (
                        <tr key={item._id || `${diet._id}-${item.mealName}`}>
                          <td className="px-2 sm:px-4 py-2 sm:py-3 align-top break-words">
                            {item.mealName || item.meal_name}
                          </td>
                          <td className="px-2 sm:px-4 py-2 sm:py-3 align-top break-words">
                            {item.quantity || "—"}
                          </td>
                          <td className="px-2 sm:px-4 py-2 sm:py-3 align-top break-words">
                            {item.timing || "—"}
                          </td>
                          <td className="px-2 sm:px-4 py-2 sm:py-3 align-top text-[#9bd8c4] hidden sm:table-cell break-words">
                            {item.notes || "—"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <div className="px-2 py-3 text-sm text-[#9bd8c4]">
                    No meals added yet.
                  </div>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
