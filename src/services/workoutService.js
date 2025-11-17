// src/services/workoutService.js
import API from "../api";

export async function createWorkout(trainerId, payload) {
  if (!trainerId) throw new Error("trainerId is required");
  const res = await API.post(`/api/trainers/${trainerId}/schedules/workouts`, payload);
  return res.data;
}

