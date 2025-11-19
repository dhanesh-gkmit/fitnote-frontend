import React, { createContext, useContext, useEffect, useState } from "react";
import { login, logout, getMe } from "../services/authService";
import { getAccessToken, setAccessToken, clearAuth } from "../api"; 
import { getAccessToken,setAccessToken } from "../api";
const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(getAccessToken());
    } catch {
      return null;
    }
  });

  const [initializing, setInitializing] = useState(true);


  useEffect(() => {
    (async () => {
      const existingToken = getAccessToken(); 

      if (!existingToken) {
        setInitializing(false);
        return;
      }

      try {
        const me = await getMe();
        setUser(me);
        setAccessToken(me)
      } catch (err) {
        clearAuth(); 
        setUser(null);
      }

      setInitializing(false);
    })();
  }, []);

  const handleLogin = async (username, password, role) => {
    const res = await login(username, password, role);

    const { user: loggedInUser, accessToken } = res;

    setAccessToken(accessToken);

    setUser(loggedInUser);
    setAccessToken(loggedInUser)

    return loggedInUser;
  };

  const handleLogout = async () => {
    await logout();
    clearAuth();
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
