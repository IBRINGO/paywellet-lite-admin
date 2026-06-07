import { useState, useEffect } from 'react';
import { transactionApi } from '@/api/transactionApi';
import { Transaction, PaginatedResponse, TransactionType, TransactionStatus } from '@/types';

export const useTransactions = (
  page = 0,
  pageSize = 10,
  filters?: {
    type?: TransactionType;
    status?: TransactionStatus;
    isOffline?: boolean;
  }
) => {
  const [data, setData] = useState<PaginatedResponse<Transaction> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchTransactions = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await transactionApi.getAll(page, pageSize, filters);
      setData(response);
    } catch (err) {
      setError('Erreur lors du chargement des transactions');
    } finally {
      setLoading(false);
    }
  };

  const filterKey = JSON.stringify(filters ?? {});

  useEffect(() => {
    fetchTransactions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize, filterKey]);

  return { data, loading, error, refetch: fetchTransactions };
};

export const useTransaction = (transactionId: string) => {
  const [data, setData] = useState<Transaction | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTransaction = async () => {
      setLoading(true);
      setError(null);
      try {
        const response = await transactionApi.getById(transactionId);
        setData(response);
      } catch (err) {
        setError('Erreur lors du chargement de la transaction');
      } finally {
        setLoading(false);
      }
    };

    if (transactionId) {
      fetchTransaction();
    }
  }, [transactionId]);

  return { data, loading, error };
};
