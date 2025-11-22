import React, { useState, useEffect } from "react";
import {
  submitWorkoutReport,
  fetchPastWorkouts,
} from "../../../services/clientDataService";

export default function WorkoutDetailModal({
  workoutData,
  clientId,
  onClose,
  onSubmitted,
}) {
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({ exercises: [] });
  const [error, setError] = useState("");
  const [alreadySubmitted, setAlreadySubmitted] = useState(false);
  const [checkingSubmission, setCheckingSubmission] = useState(true);

  const workout = workoutData?.workout;
  const day = workoutData?.day || workoutData?.day_of_week;

  // Check if today matches the workout day
  const today = new Date().toLocaleDateString("en-US", { weekday: "long" });
  const isToday = day === today;
  const todayDate = new Date().toISOString().split("T")[0];

  // Check if workout has already been submitted for today
  useEffect(() => {
    const checkIfSubmitted = async () => {
      if (!clientId || !workout?._id || !isToday) {
        setCheckingSubmission(false);
        return;
      }

      try {
        const res = await fetchPastWorkouts(clientId);
        const history = Array.isArray(res?.history) ? res.history : [];

        // Check if there's a submission for this workout on today's date
        const submittedToday = history.some(
          (h) => h.workout_id === workout._id && h.performed_date === todayDate
        );

        setAlreadySubmitted(submittedToday);
      } catch (err) {
        console.error("Error checking submission status:", err);
        setAlreadySubmitted(false);
      } finally {
        setCheckingSubmission(false);
      }
    };

    checkIfSubmitted();
  }, [clientId, workout?._id, isToday, todayDate]);

  useEffect(() => {
    if (workout?.exercises && workout.exercises.length > 0) {
      const initialExercises = workout.exercises.map((ex) => {
        const expectedSets = ex.planned_sets || 0;
        return {
          exerciseName: ex.exercise_name || "",
          expectedSets: expectedSets,
          expectedWeights: Array.isArray(ex.planned_weights)
            ? ex.planned_weights
            : [],
          expectedReps: Array.isArray(ex.planned_reps) ? ex.planned_reps : [],
          attainedSets: expectedSets, // Fixed to expected sets
          attainedWeights: Array(expectedSets).fill(""),
          attainedReps: Array(expectedSets).fill(""),
        };
      });
      setFormData({ exercises: initialExercises });
    }
  }, [workout]);

  const handleSetFieldChange = (exIndex, setIndex, field, value) => {
    setFormData((prev) => {
      const exercises = prev.exercises.map((ex, idx) => {
        if (idx !== exIndex) return ex;
        // Ensure arrays are properly initialized and preserve existing values
        const currentArray = Array.isArray(ex[field])
          ? [...ex[field]]
          : Array(ex.expectedSets || 0).fill("");
        // Ensure array is long enough, preserving existing values
        while (currentArray.length < (ex.expectedSets || 0)) {
          currentArray.push("");
        }
        // Update the specific index
        const newArray = [...currentArray];
        newArray[setIndex] = value;
        return { ...ex, [field]: newArray };
      });
      return { ...prev, exercises };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (!workout?._id) {
      setError("Workout ID is missing");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        workoutId: workout._id,
        performed_date: new Date().toISOString().split("T")[0],
        exercises: formData.exercises.map((ex) => ({
          exerciseName: ex.exerciseName,
          attainedSets: parseInt(ex.attainedSets) || 0,
          attainedWeights: ex.attainedWeights.map((w) => parseFloat(w) || 0),
          attainedReps: ex.attainedReps.map((r) => parseInt(r) || 0),
        })),
      };

      await submitWorkoutReport(clientId, payload);
      setAlreadySubmitted(true);
      onSubmitted();
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Failed to submit workout report"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!workout) return null;

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center px-4 py-4">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div className="relative z-50 w-full max-w-4xl rounded-2xl border border-white/10 bg-[#020c0b]/95 p-4 sm:p-6 md:p-8 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 mb-4 sm:mb-6">
          <div className="flex-1 min-w-0">
            <h2 className="text-xl sm:text-2xl font-semibold text-[#d7f7ec] break-words">
              {workout.name}
            </h2>
            <p className="text-sm text-[#9bd8c4] mt-1">Day: {day}</p>
          </div>
          <button
            onClick={onClose}
            className="text-[#9bd8c4] hover:text-white text-2xl sm:text-3xl"
          >
            ×
          </button>
        </div>

        {workout.notes && (
          <div className="mb-6 p-4 bg-white/5 rounded-lg">
            <p className="text-[#d7f7ec] text-sm">{workout.notes}</p>
          </div>
        )}

        <div className="mb-4 sm:mb-6">
          <h3 className="text-lg sm:text-xl font-semibold text-[#d7f7ec] mb-3 sm:mb-4">
            Exercises
          </h3>
          <div className="space-y-3 sm:space-y-4">
            {workout.exercises?.map((exercise, exIdx) => (
              <div
                key={exIdx}
                className="bg-white/5 rounded-lg p-3 sm:p-4 border border-white/10"
              >
                <div className="overflow-x-auto scrollbar-hide">
                  <div className="min-w-[500px]">
                    <div className="font-medium text-sm sm:text-base text-[#d7f7ec] mb-2 sm:mb-3 break-words">
                      {exercise.exercise_name}
                    </div>
                    <div className="grid  grid-cols-4 gap-1 sm:gap-2 text-xs sm:text-sm text-[#9bd8c4] mb-2">
                      <div>Set</div>
                      <div className="sm:block">Expected Weight</div>
                      <div className="sm:block">Expected Reps</div>
                      <div>Total Sets: {exercise.planned_sets || 0}</div>
                    </div>


                    {Array.from({ length: exercise.planned_sets || 0 }).map(
                      (_, setIdx) => (
                        <div
                          key={setIdx}
                          className="grid grid-cols-4 gap-1 sm:gap-2 text-xs sm:text-sm mb-2"
                        >
                          <div className="text-[#9bd8c4]">Set {setIdx + 1}</div>
                          <div className="text-[#d7f7ec]">
                            {exercise.planned_weights?.[setIdx] ?? "-"} kg
                          </div>
                          <div className="text-[#d7f7ec]  sm:block">
                            {exercise.planned_reps?.[setIdx] ?? "-"} reps
                          </div>
                        </div>
                      )
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {isToday && (
          <div className="mt-6 pt-6 border-t border-white/10">
            {checkingSubmission ? (
              <div className="text-center text-[#9bd8c4] text-sm py-4">
                Checking submission status...
              </div>
            ) : alreadySubmitted ? (
              <div className="text-center py-4">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-green-500/20 border border-green-500/50 text-green-300">
                  <svg
                    className="w-5 h-5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M5 13l4 4L19 7"
                    />
                  </svg>
                  <span>Workout report already submitted for today</span>
                </div>
                <p className="text-sm text-[#9bd8c4]/70 mt-2">
                  You can view this report in the Past Workouts section.
                </p>
              </div>
            ) : !showForm ? (
              <button
                onClick={() => setShowForm(true)}
                className="w-full px-6 py-3 rounded-lg bg-[#15e38a] text-black font-semibold hover:bg-[#12c977] transition-colors"
              >
                Update and Save Report
              </button>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-6">
                <h3 className="text-xl font-semibold text-[#d7f7ec]">
                  Workout Report
                </h3>
                {error && (
                  <div className="p-3 bg-red-500/20 border border-red-500/50 rounded-lg text-red-300 text-sm">
                    {error}
                  </div>
                )}

                {formData.exercises.map((ex, exIdx) => (
                  <div
                    key={exIdx}
                    className="bg-white/5 rounded-lg p-4 border border-white/10"
                  >
                    <div className="font-medium text-[#d7f7ec] mb-3">
                      {ex.exerciseName}
                    </div>

                    {/* Sets Comparison */}
                    <div className="mb-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs sm:text-sm text-[#9bd8c4] mb-1">
                          Expected Sets
                        </label>
                        <div className="rounded-lg bg-[#052a28] border border-[#0f544f] px-3 sm:px-4 py-2 text-sm sm:text-base text-[#d7f7ec]">
                          {ex.expectedSets || "-"}
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs sm:text-sm text-[#9bd8c4] mb-1">
                          Attained Sets
                        </label>
                        <div className="rounded-lg bg-[#052a28] border border-[#0f544f] px-3 sm:px-4 py-2 text-sm sm:text-base text-[#d7f7ec]">
                          {ex.attainedSets || ex.expectedSets || "-"}
                        </div>
                        <p className="text-xs text-[#9bd8c4]/70 mt-1">
                          (Fixed to expected sets)
                        </p>
                      </div>
                    </div>

                    {/* Sets Details */}
                    <div className="space-y-3">
                      <div className="text-sm font-semibold text-[#9bd8c4] mb-2">
                        Set Details
                      </div>
                      {Array.from({
                        length: ex.expectedSets || 0,
                      }).map((_, setIdx) => {
                        // Ensure arrays are properly initialized with preserved values
                        const weights = Array.isArray(ex.attainedWeights)
                          ? [...ex.attainedWeights]
                          : Array(ex.expectedSets || 0).fill("");
                        const reps = Array.isArray(ex.attainedReps)
                          ? [...ex.attainedReps]
                          : Array(ex.expectedSets || 0).fill("");
                        // Ensure arrays are long enough, preserving existing values
                        while (weights.length < (ex.expectedSets || 0)) {
                          weights.push("");
                        }
                        while (reps.length < (ex.expectedSets || 0)) {
                          reps.push("");
                        }

                        return (
                          <div
                            key={setIdx}
                            className="bg-white/5 rounded-lg p-3 border border-white/10"
                          >
                            <div className="text-xs text-[#9bd8c4] mb-2 font-medium">
                              Set {setIdx + 1}
                            </div>
                            <div className="grid grid-cols-2 gap-3 mb-2">
                              <div>
                                <label className="block text-xs text-[#9bd8c4] mb-1">
                                  Expected Weight (kg)
                                </label>
                                <div className="rounded-lg bg-[#052a28] border border-[#0f544f] px-3 py-2 text-[#d7f7ec] text-sm">
                                  {ex.expectedWeights?.[setIdx] ?? "-"}
                                </div>
                              </div>
                              <div>
                                <label className="block text-xs text-[#9bd8c4] mb-1">
                                  Attained Weight (kg) *
                                </label>
                                <input
                                  type="number"
                                  step="0.1"
                                  className="w-full rounded-lg bg-[#052a28] border border-[#0f544f] px-3 py-2 text-[#d7f7ec] focus:outline-none focus:ring-2 focus:ring-[#15e38a] text-sm"
                                  value={weights[setIdx] || ""}
                                  onChange={(e) =>
                                    handleSetFieldChange(
                                      exIdx,
                                      setIdx,
                                      "attainedWeights",
                                      e.target.value
                                    )
                                  }
                                />
                              </div>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="block text-xs text-[#9bd8c4] mb-1">
                                  Expected Reps
                                </label>
                                <div className="rounded-lg bg-[#052a28] border border-[#0f544f] px-3 py-2 text-[#d7f7ec] text-sm">
                                  {ex.expectedReps?.[setIdx] ?? "-"}
                                </div>
                              </div>
                              <div>
                                <label className="block text-xs text-[#9bd8c4] mb-1">
                                  Attained Reps *
                                </label>
                                <input
                                  type="number"
                                  min="0"
                                  className="w-full rounded-lg bg-[#052a28] border border-[#0f544f] px-3 py-2 text-[#d7f7ec] focus:outline-none focus:ring-2 focus:ring-[#15e38a] text-sm"
                                  value={reps[setIdx] || ""}
                                  onChange={(e) =>
                                    handleSetFieldChange(
                                      exIdx,
                                      setIdx,
                                      "attainedReps",
                                      e.target.value
                                    )
                                  }
                                />
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))}

                <div className="flex items-center justify-end gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowForm(false)}
                    className="px-4 py-2 rounded-lg border border-transparent text-sm text-[#9bd8c4] hover:text-white"
                    disabled={submitting}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2 rounded-lg bg-[#15e38a] text-black font-semibold hover:bg-[#12c977] disabled:opacity-60 disabled:cursor-not-allowed"
                    disabled={submitting}
                  >
                    Submit Report
                    {submitting ? "Submitting..." : "Submit Report"}
                  </button>
                </div>
              </form>
            )}
          </div>
        )}

        {!isToday && (
          <div className="mt-6 pt-6 border-t border-white/10 text-center text-[#9bd8c4] text-sm">
            This workout is scheduled for {day}. You can submit a report on that
            day.
          </div>
        )}
      </div>
    </div>
  );
}
