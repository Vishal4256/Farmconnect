import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI, tokenStorage } from '../services/api';
import toast from 'react-hot-toast';

const AuthContext = createContext();

export const getDashboardPathByRole = (role) => {
  if (role === 'farmer') return '/farmer/dashboard';
  if (role === 'admin') return '/admin/dashboard';
  if (role === 'consumer') return '/consumer/dashboard';
  return '/';
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(() => tokenStorage.get('access_token'));
  const [loading, setLoading] = useState(true);

  const fetchCurrentUser = useCallback(async () => {
    const accessToken = tokenStorage.get('access_token');
    if (!accessToken) {
      setUser(null);
      setToken(null);
      return null;
    }

    try {
      const res = await authAPI.me();
      const verifiedUser = res.data?.user;
      if (!verifiedUser || verifiedUser.status === 'suspended') {
        tokenStorage.clear();
        setUser(null);
        setToken(null);
        return null;
      }

      tokenStorage.updateUser(verifiedUser);
      setUser(verifiedUser);
      setToken(tokenStorage.get('access_token'));
      return verifiedUser;
    } catch (err) {
      tokenStorage.clear();
      setUser(null);
      setToken(null);
      return null;
    }
  }, []);

  useEffect(() => {
    let active = true;

    const initializeAuth = async () => {
      const accessToken = tokenStorage.get('access_token');
      if (!accessToken) {
        if (active) {
          setUser(null);
          setToken(null);
          setLoading(false);
        }
        return;
      }

      await fetchCurrentUser();
      if (active) {
        setLoading(false);
      }
    };

    initializeAuth();
    return () => {
      active = false;
    };
  }, [fetchCurrentUser]);

  const login = async (email, password, rememberMe = false) => {
    try {
      const res = await authAPI.login({ email, password, remember_me: rememberMe });
      const { tokens, user: userData } = res.data;

      tokenStorage.setSession(tokens, userData, rememberMe);
      setUser(userData);
      setToken(tokens.access);
      toast.success(`Welcome back, ${userData.name}!`);
      return { success: true, user: userData };
    } catch (err) {
      const msg = err.response?.data?.error || 'Login failed. Please check your credentials.';
      toast.error(msg);
      return { success: false, error: msg };
    }
  };

  const register = async (userData) => {
    try {
      const res = await authAPI.register(userData);
      const { tokens, user: newUser } = res.data;

      tokenStorage.setSession(tokens, newUser, true);
      setUser(newUser);
      setToken(tokens.access);
      toast.success('Registration successful! Welcome to FarmConnect.');
      return { success: true, user: newUser };
    } catch (err) {
      const msg = err.response?.data?.error || 'Registration failed.';
      toast.error(msg);
      return { success: false, error: msg };
    }
  };

  const logout = async () => {
    const refreshToken = tokenStorage.get('refresh_token');
    try {
      await authAPI.logout(refreshToken);
    } catch (err) {
      // Clear local session even if server request fails
    } finally {
      tokenStorage.clear();
      setUser(null);
      setToken(null);
      toast.success('Logged out successfully.');
    }
  };

  const updateUser = (updatedData) => {
    const merged = { ...user, ...updatedData };
    setUser(merged);
    tokenStorage.updateUser(merged);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || null,
        token,
        isAuthenticated: !!token && !!user,
        loading,
        login,
        register,
        logout,
        fetchCurrentUser,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
