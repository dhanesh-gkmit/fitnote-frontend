import API, { setAccessToken } from "../api";
import { setAccessToken } from "../api";
export const login = async (username, password, role) => {
  const res = await API.post("/auth/login", { username, password, role });

  const accessToken = res?.data?.accessToken;
  const user = res?.data?.user;

  if (accessToken) setAccessToken(ascessToken);
  if (user) setUser(user);

  return user;
};

export const logout = async () => {
  try {
    await API.post("/auth/logout");
  } catch (e) {
    console.error("Logout failed:", e);
  }

  clearAuth();
};

export const getMe = async () => {
  const res = await API.get("/auth/me");
  return res?.data?.user;
};
