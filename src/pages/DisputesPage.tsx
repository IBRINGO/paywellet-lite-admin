import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { disputesApi } from '@/api/riskApi';
import { Card, CardContent } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { formatAmount, formatDate } from '@/utils/formatters';
import { useToast } from '@/hooks/useToast';
import { Dispute } from '@/types';

export const DisputesPage: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [resolveDispute, setResolveDispute] = useState<Dispute | null>(null);
  const [loading, setLoading] = useState(false);
  const form = useForm<{ resolution: string; amount: string }>();

  const load = () => disputesApi.getAll().then(setDisputes);
  useEffect(() => { load(); }, []);

  const handleResolve = async (data: { resolution: string; amount: string }) => {
    if (!resolveDispute) return;
    setLoading(true);
    try {
      await disputesApi.resolve(resolveDispute.disputeId, data.resolution, data.amount);
      addToast({ type: 'success', message: 'Litige résolu' });
      setResolveDispute(null);
      load();
    } catch {
      addToast({ type: 'error', message: 'Erreur' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: 'Risques', path: '/risk' }, { label: 'Litiges' }]} />
      <h1 className="text-2xl font-bold">Litiges</h1>

      <Card>
        <CardContent className="pt-6">
          <Table
            columns={[
              { key: 'disputeId', header: 'ID' },
              { key: 'transactionId', header: 'Transaction', render: (v) => (
                <Button variant="ghost" size="sm" onClick={() => navigate(`/transactions`)}>{v}</Button>
              )},
              { key: 'walletId', header: 'Wallet' },
              { key: 'amount', header: 'Montant', render: (v) => formatAmount(v) },
              { key: 'status', header: 'Statut', render: (v) => <Badge variant={v === 'OPEN' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}>{v}</Badge> },
              { key: 'reason', header: 'Raison' },
              { key: 'openedAt', header: 'Ouvert', render: (v) => formatDate(v) },
              { key: 'actions', header: 'Actions', render: (_, row: Dispute) => (
                row.status !== 'RESOLVED' ? (
                  <Button size="sm" onClick={() => setResolveDispute(row)}>Résoudre</Button>
                ) : null
              )},
            ]}
            data={disputes}
          />
        </CardContent>
      </Card>

      <Modal isOpen={!!resolveDispute} onClose={() => setResolveDispute(null)} title="Résoudre le litige">
        <form onSubmit={form.handleSubmit(handleResolve)} className="space-y-3">
          <Input label="Décision / commentaire *" {...form.register('resolution', { required: true })} />
          <Input label="Montant remboursé" type="number" step="0.01" {...form.register('amount')} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setResolveDispute(null)}>Annuler</Button>
            <Button type="submit" loading={loading}>Confirmer</Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
