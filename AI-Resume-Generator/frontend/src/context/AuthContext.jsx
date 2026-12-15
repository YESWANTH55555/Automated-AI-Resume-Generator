import React, { createContext, useState, useEffect, useContext } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Check if user is logged in on app load
  useEffect(() => {
    const checkLoggedIn = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get('/auth/me');
        if (response.data.success) {
          setUser(response.data);
        } else {
          localStorage.removeItem('token');
        }
      } catch (err) {
        console.error('Failed to load user profile:', err);
        localStorage.removeItem('token');
      } finally {
        setLoading(false);
      }
    };

    checkLoggedIn();
  }, []);

  // Login handler
  const login = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/auth/login', { email, password });
      if (response.data.success) {
        const { token, ...userData } = response.data;
        localStorage.setItem('token', token);
        setUser(userData);
        return { success: true };
      } else {
        setError(response.data.message || 'Login failed');
        return { success: false, message: response.data.message || 'Login failed' };
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || 
        (!err.response ? 'Cannot connect to backend server. Please make sure your backend server (port 5000) and MongoDB are running.' : 'Login failed. Please check your credentials.');
      setError(errMsg);
      return { success: false, message: errMsg };
    } finally {
      setLoading(false);
    }
  };

  // Register handler
  const register = async (name, email, password, confirmPassword) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.post('/auth/register', { name, email, password, confirmPassword });
      if (response.data.success) {
        const { token, ...userData } = response.data;
        localStorage.setItem('token', token);
        setUser(userData);
        return { success: true };
      } else {
        setError(response.data.message || 'Registration failed');
        return { success: false, message: response.data.message || 'Registration failed' };
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || 
        (!err.response ? 'Cannot connect to backend server. Please make sure your backend server (port 5000) and MongoDB are running.' : 'Registration failed.');
      setError(errMsg);
      return { success: false, message: errMsg };
    } finally {
      setLoading(false);
    }
  };

  // Logout handler
  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  // Update Profile handler
  const updateProfile = async (data) => {
    setLoading(true);
    setError(null);
    try {
      const response = await api.put('/auth/profile', data);
      if (response.data.success) {
        const { token, ...userData } = response.data;
        if (token) {
          localStorage.setItem('token', token);
        }
        setUser(userData);
        return { success: true };
      } else {
        return { success: false, message: response.data.message || 'Update failed' };
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Update failed';
      setError(errMsg);
      return { success: false, message: errMsg };
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        error,
        login,
        register,
        logout,
        updateProfile,
        isAuthenticated: !!user,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
