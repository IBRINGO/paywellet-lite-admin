import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authApi } from '@/api/authApi';
import { authStore } from '@/store/authStore';
import { notificationStore } from '@/store/notificationStore';

export const useAuth = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { isAuthenticated, userId, role } = authStore();

  const login = async (phoneNumber: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const response = await authApi.login(phoneNumber, password);
      authStore.getState().setTokens(response.accessToken, response.refreshToken);
      authStore.getState().setAuth(response.userId, response.role);
      notificationStore.getState().addNotification({
        type: 'success',
        message: 'Connexion réussie',
      });
      navigate('/dashboard');
    } catch (err) {
      setError('Échec de la connexion : ' + err);
      notificationStore.getState().addNotification({
        type: 'error',
        message: 'Échec de la connexion',
      });
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    try {
      await authApi.logout();
      authStore.getState().logout();
      notificationStore.getState().addNotification({
        type: 'info',
        message: 'Déconnexion réussie',
      });
      navigate('/login');
    } catch (err) {
      authStore.getState().logout();
      navigate('/login');
    } finally {
      setLoading(false);
    }
  };

  return {
    isAuthenticated,
    userId,
    role,
    loading,
    error,
    login,
    logout,
  };
};
