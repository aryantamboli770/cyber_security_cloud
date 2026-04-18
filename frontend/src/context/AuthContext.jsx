import React, { createContext, useState, useEffect } from 'react';
import axios from 'axios';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [isSecureMode, setIsSecureMode] = useState(false); // Global toggle for vulnerable/secure mode
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
    setLoading(false);
  }, []);

  const login = async (email, password) => {
    try {
      const endpoint = isSecureMode ? '/api/secure/login' : '/api/vulnerable/login';
      const res = await axios.post(`http://localhost:5000${endpoint}`, { email, password });
      setUser(res.data.user);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      localStorage.setItem('token', res.data.token);
      return res.data;
    } catch (err) {
      throw err;
    }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('user');
    localStorage.removeItem('token');
  };

  const toggleSecurityMode = () => {
    setIsSecureMode(!isSecureMode);
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, isSecureMode, toggleSecurityMode, loading }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};
