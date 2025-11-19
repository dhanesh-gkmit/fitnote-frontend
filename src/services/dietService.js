// src/services/dietService.js
import API from "../api";

export async function createDiet(trainerId, payload) {
  if (!trainerId) throw new Error("trainerId is required");
  const res = await API.post(
    `/api/trainers/${trainerId}/schedules/diets`,
    payload
  );
  return res.data;
}

export async function fetchDiets(trainerId) {
  if (!trainerId) throw new Error("trainerId is required");
  const res = await API.get(`/api/trainers/${trainerId}/diets`);
  return res.data;
}

export async function fetchDietAssignOptions(trainerId, dietId) {
  if (!trainerId || !dietId)
    throw new Error("trainerId and dietId are required");
  const res = await API.get(
    `/api/trainers/${trainerId}/diets/${dietId}/assign-options`
  );
  return res.data;
}

export async function assignDietToClient(trainerId, dietId, clientId) {
  if (!trainerId || !dietId || !clientId)
    throw new Error("trainerId, dietId and clientId are required");
  const res = await API.post(
    `/api/trainers/${trainerId}/schedules/${dietId}/clients`,
    {
      clientIds: [clientId],
    }
  );
  return res.data;
}

export async function updateDiet(trainerId, dietId, payload) {
  if (!trainerId || !dietId)
    throw new Error("trainerId and dietId are required");
  const res = await API.patch(
    `/api/trainers/${trainerId}/schedules/${dietId}`,
    payload
  );
  return res.data;
}

export async function deleteDietSchedule(trainerId, dietId) {
  if (!trainerId || !dietId)
    throw new Error("trainerId and dietId are required");
  const res = await API.delete(
    `/api/trainers/${trainerId}/schedules/diets/${dietId}`
  );
  return res.data;
}
