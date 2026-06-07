import { useState, useEffect } from 'react';
import { riskApi } from '@/api/riskApi';
import { FraudAlert, PaginatedResponse, AlertType, AlertSeverity, AlertStatus } from '@/types';

export const useFraudAlerts = (
  page = 0,
  pageSize = 10,
  filters?: {
    type?: AlertType;
    severity?: AlertSeverity;
    status?: AlertStatus;
  }
) => {
  const [data, setData] = useState<PaginatedResponse<FraudAlert> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchAlerts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await riskApi.getAllAlerts(page, pageSize, filters);
      setData(response);
    } catch (err) {
      setError('Erreur lors du chargement des alertes');
    } finally {
      setLoading(false);
    }
  };

  const filterKey = JSON.stringify(filters ?? {});

  useEffect(() => {
    fetchAlerts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, pageSize, filterKey]);

  return { data, loading, error, refetch: fetchAlerts };
};
