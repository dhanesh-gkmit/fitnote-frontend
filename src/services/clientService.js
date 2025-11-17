// src/services/clientService.js
import API from "../api";

export async function createClient(trainerId, payload) {
  if (!trainerId) throw new Error("trainerId is required");
  const res = await API.post(`/api/trainers/${trainerId}/clients`, payload);
  return res.data;
}

export async function getSingleClient(trainerId, clientId) {
  if (!trainerId || !clientId) throw new Error("trainerId and clientId are required");
  const res = await API.get(`/api/trainers/${trainerId}/clients/${clientId}`);
  return res.data;
}

export async function removeClientFromSchedule(trainerId, scheduleId, clientId) {
  if (!trainerId || !scheduleId || !clientId) throw new Error("trainerId, scheduleId and clientId are required");
  const res = await API.delete(`/api/trainers/${trainerId}/schedules/${scheduleId}/clients/${clientId}`);
  return res.data;
}

export async function deleteClient(trainerId, clientId) {
  if (!trainerId || !clientId) throw new Error("trainerId and clientId are required");
  const res = await API.delete(`/api/trainers/${trainerId}/clients/${clientId}`);
  return res.data;
}
