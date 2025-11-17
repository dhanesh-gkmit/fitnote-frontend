import API from "../api";

export const login = async (username, password, role) => {
  const res = await API.post("/auth/login", { username, password, role });

  const { message, accessToken, user } = res.data;

  if (accessToken) {
    localStorage.setItem("token", accessToken);
    localStorage.setItem("accessToken", accessToken);
  }
  if (user) localStorage.setItem("user", JSON.stringify(user));

  return { message, accessToken, user };
};


export const logout = async () => {
  try {
    await API.post("/auth/logout");
  } catch (e) {}

  localStorage.removeItem("token");
  localStorage.removeItem("accessToken");
  localStorage.removeItem("user");
};

export const getMe = async () => {
  const res = await API.get("/auth/me");
  return res.data.user;
};
