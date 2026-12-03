import React, { createContext, useContext, useState, useCallback } from 'react';
import api from '../api/axios';

const ComplaintContext = createContext();
export const useComplaints = () => useContext(ComplaintContext);

export const ComplaintProvider = ({ children }) => {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchComplaints = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/complaints');
      setComplaints(data);
    } finally {
      setLoading(false);
    }
  }, []);

  const createComplaint = async (payload) => {
    const { data } = await api.post('/complaints', payload);
    setComplaints((prev) => [data, ...prev]);
    return data;
  };

  const updateStatus = async (id, status) => {
    const { data } = await api.put(`/complaints/${id}/status`, { status });
    setComplaints((prev) => prev.map((c) => (c._id === id ? data : c)));
    return data;
  };

  const assignAgent = async (id, agentId) => {
    const { data } = await api.put(`/complaints/${id}/assign`, { agentId });
    setComplaints((prev) => prev.map((c) => (c._id === id ? data : c)));
    return data;
  };

  const deleteComplaint = async (id) => {
    await api.delete(`/complaints/${id}`);
    setComplaints((prev) => prev.filter((c) => c._id !== id));
  };

  return (
    <ComplaintContext.Provider
      value={{ complaints, loading, fetchComplaints, createComplaint, updateStatus, assignAgent, deleteComplaint }}
    >
      {children}
    </ComplaintContext.Provider>
  );
};
