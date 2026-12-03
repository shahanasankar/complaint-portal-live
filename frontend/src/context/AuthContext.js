import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/axios';

const AuthContext = createContext();
export const useAuth = () => useContext(AuthContext);

export const roleHome = (role) =>
  role === 'admin' ? '/admin' : role === 'agent' ? '/agent' : '/dashboard';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('user'));
    } catch {
      return null;
    }
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user) localStorage.setItem('user', JSON.stringify(user));
    else localStorage.removeItem('user');
  }, [user]);

  const authenticate = async (path, body) => {
    setLoading(true);
    try {
      const { data } = await api.post(path, body);
      localStorage.setItem('token', data.token);
      setUser(data);
      return { success: true, user: data };
    } catch (err) {
      return { success: false, message: err.response?.data?.message || 'Something went wrong' };
    } finally {
      setLoading(false);
    }
  };

  const login = (email, password) => authenticate('/auth/login', { email, password });
  const register = (name, email, password, role) =>
    authenticate('/auth/register', { name, email, password, role });

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, login, register, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
