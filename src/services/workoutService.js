// src/services/workoutService.js
import API from "../api";

export async function createWorkout(trainerId, payload) {
  if (!trainerId) throw new Error("trainerId is required");
  const res = await API.post(`/api/trainers/${trainerId}/schedules/workouts`, payload);
  return res.data;
}

export async function fetchWorkouts(trainerId) {
  if (!trainerId) throw new Error("trainerId is required");
  const res = await API.get(`/api/trainers/${trainerId}/workouts`);
  return res.data;
}

export async function fetchWorkoutAssignOptions(trainerId, workoutId) {
  if (!trainerId || !workoutId) throw new Error("trainerId and workoutId are required");
  const res = await API.get(`/api/trainers/${trainerId}/workouts/${workoutId}/assign-options`);
  return res.data;
}

export async function assignWorkoutToClient(trainerId, workoutId, clientId, dayOfWeek) {
  if (!trainerId || !workoutId || !clientId || !dayOfWeek) {
    throw new Error("trainerId, workoutId, clientId and dayOfWeek are required");
  }
  const res = await API.post(`/api/trainers/${trainerId}/schedules/${workoutId}/clients`, {
    clientIds: [clientId],
    day_of_week: dayOfWeek,
  });
  return res.data;
}

export async function deleteWorkout(trainerId, workoutId) {
  if (!trainerId || !workoutId) throw new Error("trainerId and workoutId are required");
  const res = await API.delete(`/api/trainers/${trainerId}/schedules/workouts/${workoutId}`);
  return res.data;
}

export async function updateWorkout(trainerId, workoutId, payload) {
  if (!trainerId || !workoutId) throw new Error("trainerId and workoutId are required");
  const res = await API.patch(`/api/trainers/${trainerId}/schedules/${workoutId}`, payload);
  return res.data;
}

