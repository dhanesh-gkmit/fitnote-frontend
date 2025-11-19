import axios from "axios";

const BASE_URL = import.meta.env.VITE_API_URL;

const API = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

const refreshInstance = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
});

export const getAccessToken = () => localStorage.getItem("token");
export const setAccessToken = (token) => localStorage.setItem("token", token);
const clearAuth = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

API.interceptors.request.use((config) => {
  const token = getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;

  try {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user?.role) config.headers["x-user-role"] = user.role;
  } catch {}

  return config;
});

let isRefreshing = false;
let failedQueue = [];
// Process all requests waiting in the queue after token refresh
const processQueue = (error, token = null) => {
  failedQueue.forEach((p) => {
    if (error) p.reject(error);
    else p.resolve(token);
  });
  failedQueue = [];
};

API.interceptors.response.use(
  (response) => response,

  async (error) => {
    const originalRequest = error.config;

    if (!error.response) return Promise.reject(error);
    if (error.response.status !== 401) return Promise.reject(error);
    if (originalRequest._retry) return Promise.reject(error);

    originalRequest._retry = true;

    if (isRefreshing) {
      return new Promise((resolve, reject) => {
        failedQueue.push({
          resolve: (token) => {
            originalRequest.headers.Authorization = `Bearer ${token}`;
            resolve(API(originalRequest));
          },
          reject,
        });
      });
    }

    isRefreshing = true;

    try {
      const refreshRes = await refreshInstance.post("/auth/refresh");
      const newAccessToken = refreshRes.data?.accessToken;

      if (!newAccessToken) throw new Error("No access token in refresh response");

      setAccessToken(newAccessToken);
      originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
      processQueue(null, newAccessToken);

      return API(originalRequest);
    } catch (err) {
      processQueue(err, null);
      clearAuth();
      window.location.href = "/login";
      return Promise.reject(err);
    } finally {
      isRefreshing = false;
    }
  }
);

export default API;
