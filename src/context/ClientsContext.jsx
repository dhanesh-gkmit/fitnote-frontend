// src/context/ClientsContext.jsx
import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from "react";
import API from "../api";
import { useAuth } from "./AuthContext";

const ClientsContext = createContext(null);

export function ClientsProvider({ children }) {
  const { user } = useAuth();
  const trainerId = user?._id || user?.id;
  const isTrainer = user?.role === "trainer";

  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchClients = useCallback(async () => {
    if (!trainerId || !isTrainer) {
      setClients([]);
      setError(null);
      setLoading(false);
      return;
    }
    
    setLoading(true);
    setError(null);

    try {
      const res = await API.get(`/api/trainers/${trainerId}/clients`);
      console.log(res.data);
      const data = Array.isArray(res.data) ? res.data : [];
      setClients(data);
    } catch (err) {
      setError(err);
      setClients([]);
    } finally {
      setLoading(false);
    }
  }, [trainerId, isTrainer]);

  useEffect(() => {
    fetchClients();
  }, [fetchClients]);

  const value = useMemo(
    () => ({
      clients,
      loading,
      error,
      refresh: fetchClients,
    }),
    [clients, loading, error, fetchClients]
  );

  return <ClientsContext.Provider value={value}>{children}</ClientsContext.Provider>;
}

export function useClients() {
  const ctx = useContext(ClientsContext);
  if (!ctx) {
    throw new Error("useClients must be used within a ClientsProvider");
  }
  return ctx;
}


