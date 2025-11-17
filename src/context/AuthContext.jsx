import React, { createContext, useContext, useEffect, useState } from "react";
import { login, logout, getMe } from "../services/authService";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  });

  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    (async () => {
      const existingToken = localStorage.getItem("token");

      if (!existingToken) {
        setInitializing(false);
        return;
      }

      try {
        const me = await getMe();
        setUser(me);
        localStorage.setItem("user", JSON.stringify(me));
      } catch (err) {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
      }
      setInitializing(false);
    })();
  }, []);

  const handleLogin = async (username, password, role) => {
    const { message, accessToken, user: userObj } = await login(
      username,
      password,
      role
    );

    // ensure context stores the actual user object (with role, etc.)
    setUser(userObj || null);

    // keep return shape compatible with existing callers
    return { message, accessToken, user: userObj };
  };

  const handleLogout = async () => {
    await logout();
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        initializing,
        login: handleLogin,
        logout: handleLogout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);

