import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useFraudAlerts } from '@/hooks/useFraudAlerts';
import { riskApi } from '@/api/riskApi';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { ALERT_SEVERITY_COLORS, ALERT_STATUS_COLORS } from '@/utils/constants';
import { formatDate } from '@/utils/formatters';
import { useToast } from '@/hooks/useToast';
import { AlertSeverity, AlertStatus, FraudAlert } from '@/types';

export const FraudAlertsPage: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [page, setPage] = useState(0);
  const [severityFilter, setSeverityFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [resolveAlert, setResolveAlert] = useState<FraudAlert | null>(null);
  const [loading, setLoading] = useState(false);

  const filters = useMemo(
    () => ({
      severity: severityFilter ? (severityFilter as AlertSeverity) : undefined,
      status: statusFilter ? (statusFilter as AlertStatus) : undefined,
    }),
    [severityFilter, statusFilter]
  );

  const { data, loading: listLoading, error, refetch } = useFraudAlerts(page, 10, filters);
  const resolveForm = useForm<{ resolution: string }>();

  React.useEffect(() => {
    const interval = setInterval(() => refetch(), 30000);
    return () => clearInterval(interval);
  }, [refetch]);

  const handleResolve = async (formData: { resolution: string }) => {
    if (!resolveAlert) return;
    setLoading(true);
    try {
      await riskApi.resolveAlert(resolveAlert.alertId, formData.resolution);
      addToast({ type: 'success', message: 'Alerte résolue' });
      setResolveAlert(null);
      refetch();
    } catch {
      addToast({ type: 'error', message: 'Erreur' });
    } finally {
      setLoading(false);
    }
  };

  const handleFalsePositive = async (alertId: string) => {
    setLoading(true);
    try {
      await riskApi.markFalsePositive(alertId);
      addToast({ type: 'success', message: 'Marqué faux positif' });
      refetch();
    } catch {
      addToast({ type: 'error', message: 'Erreur' });
    } finally {
      setLoading(false);
    }
  };

  const handleEscalate = async (alertId: string) => {
    setLoading(true);
    try {
      await riskApi.escalateAlert(alertId);
      addToast({ type: 'success', message: 'Alerte escaladée' });
      refetch();
    } catch {
      addToast({ type: 'error', message: 'Erreur' });
    } finally {
      setLoading(false);
    }
  };

  const handleInvestigate = async (alertId: string) => {
    await riskApi.investigateAlert(alertId);
    addToast({ type: 'info', message: 'Investigation démarrée' });
    refetch();
  };

  if (listLoading && !data) return <div>Chargement...</div>;
  if (error) return <div>Erreur: {error}</div>;

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: 'Risques', path: '/risk' }, { label: 'Alertes fraude' }]} />
      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">Alertes Fraude</h1>
        <Button variant="ghost" size="sm" onClick={() => refetch()}>Rafraîchir (auto 30s)</Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex gap-4">
            <Select options={[{ value: '', label: 'Sévérité' }, { value: 'CRITICAL', label: 'Critique' }, { value: 'HIGH', label: 'Haute' }, { value: 'MEDIUM', label: 'Moyenne' }, { value: 'LOW', label: 'Faible' }]} value={severityFilter} onChange={(e) => setSeverityFilter(e.target.value)} className="w-40" />
            <Select options={[{ value: '', label: 'Statut' }, { value: 'OPEN', label: 'Ouvert' }, { value: 'INVESTIGATING', label: 'Investigation' }, { value: 'RESOLVED', label: 'Résolu' }, { value: 'FALSE_POSITIVE', label: 'Faux positif' }, { value: 'ESCALATED', label: 'Escaladé' }]} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="w-40" />
          </div>
        </CardHeader>
        <CardContent>
          <Table
            columns={[
              { key: 'alertId', header: 'ID' },
              { key: 'walletId', header: 'Wallet', render: (v) => <Button variant="ghost" size="sm" onClick={() => navigate(`/wallets/${v}`)}>{v}</Button> },
              { key: 'transactionId', header: 'Transaction', render: (v) => v ? <Button variant="ghost" size="sm" onClick={() => navigate('/transactions')}>{v}</Button> : '-' },
              { key: 'alertType', header: 'Type' },
              { key: 'severity', header: 'Sévérité', render: (v) => <Badge variant={ALERT_SEVERITY_COLORS[v as AlertSeverity]}>{v}</Badge> },
              { key: 'status', header: 'Statut', render: (v) => <Badge variant={ALERT_STATUS_COLORS[v as AlertStatus]}>{v}</Badge> },
              { key: 'detectedAt', header: 'Date', render: (v) => formatDate(v) },
              {
                key: 'actions',
                header: 'Actions',
                render: (_, row: FraudAlert) => (
                  <div className="flex flex-wrap gap-1">
                    {row.status === 'OPEN' && (
                      <Button variant="primary" size="sm" onClick={() => handleInvestigate(row.alertId)}>Investiguer</Button>
                    )}
                    {row.status === 'INVESTIGATING' && (
                      <Button variant="primary" size="sm" onClick={() => setResolveAlert(row)}>Résoudre</Button>
                    )}
                    {['OPEN', 'INVESTIGATING'].includes(row.status) && (
                      <>
                        <Button variant="ghost" size="sm" onClick={() => handleFalsePositive(row.alertId)}>Faux positif</Button>
                        <Button variant="danger" size="sm" onClick={() => handleEscalate(row.alertId)}>Escalader</Button>
                      </>
                    )}
                  </div>
                ),
              },
            ]}
            data={data?.data || []}
          />
          {data && (
            <div className="flex justify-between mt-4">
              <p className="text-sm text-gray-600">{data.total} alertes</p>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>Précédent</Button>
                <Button variant="secondary" size="sm" disabled={page >= data.totalPages - 1} onClick={() => setPage(page + 1)}>Suivant</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Modal isOpen={!!resolveAlert} onClose={() => setResolveAlert(null)} title="Résoudre l'alerte">
        <form onSubmit={resolveForm.handleSubmit(handleResolve)} className="space-y-3">
          <Input label="Résolution *" {...resolveForm.register('resolution', { required: true })} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setResolveAlert(null)}>Annuler</Button>
            <Button type="submit" loading={loading}>Confirmer</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
