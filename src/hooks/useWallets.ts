import { useState, useEffect } from 'react';
import { walletApi } from '@/api/walletApi';
import { Wallet } from '@/types';

export const usePendingWallets = () => {
  const [data, setData] = useState<Wallet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPendingWallets = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await walletApi.getPending();
      setData(response);
    } catch (err) {
      setError('Erreur lors du chargement des wallets en attente');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPendingWallets();
  }, []);

  return { data, loading, error, refetch: fetchPendingWallets };
};

export const useWallet = (walletId: string) => {
  const [data, setData] = useState<Wallet | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchWallet = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await walletApi.getById(walletId);
        setData(response);
      } catch (err) {
        setError('Erreur lors du chargement du wallet');
      } finally {
        setLoading(false);
      }
    };

    if (walletId) {
      fetchWallet();
    }
  }, [walletId]);

  return { data, loading, error };
};

export const useUserWallets = (userId: string) => {
  const [data, setData] = useState<Wallet[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchUserWallets = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await walletApi.getByUserId(userId);
        setData(response);
      } catch (err) {
        setError('Erreur lors du chargement des wallets');
      } finally {
        setLoading(false);
      }
    };

    if (userId) {
      fetchUserWallets();
    }
  }, [userId]);

  return { data, loading, error };
};
