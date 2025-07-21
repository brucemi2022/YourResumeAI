import React, { useEffect } from 'react';
import { useAuthStore } from '../stores/authStore';
import api from '../services/api';

interface AuthProviderProps {
  children: React.ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const { token, setLoading, login, logout } = useAuthStore();

  useEffect(() => {
    const verifyToken = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      setLoading(true);
      
      try {
        const response = await api.get('/api/auth/profile');
        if (response.data.success) {
          login(token, response.data.data.user);
        } else {
          logout();
        }
      } catch (error) {
        console.error('Token verification failed:', error);
        logout();
      } finally {
        setLoading(false);
      }
    };

    verifyToken();
  }, [token, setLoading, login, logout]);

  return <>{children}</>;
};