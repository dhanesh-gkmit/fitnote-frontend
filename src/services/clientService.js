// src/services/clientService.js
import API from "../api";

export async function createClient(trainerId, payload) {
  if (!trainerId) throw new Error("trainerId is required");
  const res = await API.post(`/api/trainers/${trainerId}/clients`, payload);
  return res.data;
}

