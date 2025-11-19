import API from "../api.js";

// Fetch workouts assigned to a client
export async function fetchAssignedWorkouts(clientId) {
  if (!clientId) throw new Error("clientId is required");
  const res = await API.get(`/api/clients/${clientId}/assigned-workouts`);
  return res.data;
}

export async function fetchAssignedDiets(clientId) {
  if (!clientId) throw new Error("clientId is required");
  const res = await API.get(`/api/clients/${clientId}/assigned-diets`);
  return res.data;
}

// Fetch past workout history for the client
export async function fetchPastWorkouts(clientId) {
  if (!clientId) throw new Error("clientId is required");
  const res = await API.get(`/api/clients/${clientId}/workout-history`);
  return res.data; // { history: [...] }
}

// Submit workout report
export async function submitWorkoutReport(clientId, payload) {
  if (!clientId) throw new Error("clientId is required");
  const res = await API.post(
    `/api/clients/${clientId}/workout-report/submit`,
    payload
  );
  return res.data;
}
