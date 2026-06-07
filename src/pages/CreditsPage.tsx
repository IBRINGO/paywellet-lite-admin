import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { creditApi } from '@/api/creditApi';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { formatAmount, formatDate } from '@/utils/formatters';
import { useToast } from '@/hooks/useToast';
import { Credit, CreditStatus } from '@/types';

const statusColors: Record<CreditStatus, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  APPROVED: 'bg-blue-100 text-blue-800',
  ACTIVE: 'bg-green-100 text-green-800',
  REPAID: 'bg-gray-100 text-gray-800',
  REJECTED: 'bg-red-100 text-red-800',
  OVERDUE: 'bg-red-100 text-red-800',
};

export const CreditsPage: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [credits, setCredits] = useState<Credit[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [rejectId, setRejectId] = useState<string | null>(null);
  const [rejectReason, setRejectReason] = useState('');
  const [loading, setLoading] = useState(false);

  const createForm = useForm({ defaultValues: { userId: '', walletId: '', amount: '', interestRate: '5', dueDate: '' } });

  const load = async () => {
    const res = await creditApi.getAll(0, 50) as { data: Credit[] };
    setCredits(res.data);
  };

  useEffect(() => { load(); }, []);

  const filtered = statusFilter ? credits.filter((c) => c.status === statusFilter) : credits;

  const handleCreate = async (data: { userId: string; walletId: string; amount: string; interestRate: string; dueDate: string }) => {
    if (parseFloat(data.amount) <= 0) {
      addToast({ type: 'error', message: 'Montant invalide' });
      return;
    }
    setLoading(true);
    try {
      await creditApi.create(data);
      addToast({ type: 'success', message: 'Demande créée' });
      setIsCreateOpen(false);
      load();
    } catch {
      addToast({ type: 'error', message: 'Erreur' });
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id: string) => {
    setLoading(true);
    try {
      await creditApi.approve(id);
      addToast({ type: 'success', message: 'Crédit approuvé' });
      load();
    } catch {
      addToast({ type: 'error', message: 'Erreur' });
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectId || !rejectReason.trim()) return;
    setLoading(true);
    try {
      await creditApi.reject(rejectId, rejectReason);
      addToast({ type: 'success', message: 'Crédit rejeté' });
      setRejectId(null);
      setRejectReason('');
      load();
    } catch {
      addToast({ type: 'error', message: 'Erreur' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">Gestion Crédits</h1>
        <Button onClick={() => setIsCreateOpen(true)}>Demande de crédit</Button>
      </div>

      <div className="flex gap-2 py-2">
        {(['PENDING', 'ACTIVE', 'OVERDUE', 'REPAID'] as CreditStatus[]).map((s) => (
          <Badge key={s} variant={statusColors[s]}>{s}</Badge>
        ))}
      </div>

      <Card>
        <CardHeader>
          <Select
            options={[{ value: '', label: 'Tous' }, { value: 'PENDING', label: 'En attente' }, { value: 'ACTIVE', label: 'Actif' }, { value: 'OVERDUE', label: 'En retard' }]}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-48"
          />
        </CardHeader>
        <CardContent>
          <Table
            columns={[
              { key: 'creditId', header: 'ID' },
              { key: 'walletId', header: 'Wallet' },
              { key: 'amount', header: 'Montant', render: (v) => formatAmount(v) },
              { key: 'status', header: 'Statut', render: (v) => <Badge variant={statusColors[v as CreditStatus]}>{v}</Badge> },
              { key: 'dueDate', header: 'Échéance', render: (v) => formatDate(v) },
              {
                key: 'actions',
                header: 'Actions',
                render: (_, row: Credit) => (
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm" onClick={() => navigate(`/credits/${row.creditId}`)}>Voir</Button>
                    {row.status === 'PENDING' && (
                      <>
                        <Button variant="primary" size="sm" onClick={() => handleApprove(row.creditId)}>Approuver</Button>
                        <Button variant="danger" size="sm" onClick={() => setRejectId(row.creditId)}>Rejeter</Button>
                      </>
                    )}
                    {row.status === 'OVERDUE' && (
                      <Button variant="ghost" size="sm" onClick={async () => { await creditApi.remind(row.creditId); addToast({ type: 'success', message: 'Relance envoyée' }); }}>Relancer</Button>
                    )}
                  </div>
                ),
              },
            ]}
            data={filtered}
          />
        </CardContent>
      </Card>

      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Nouvelle demande de crédit">
        <form onSubmit={createForm.handleSubmit(handleCreate)} className="space-y-3">
          <Input label="User ID *" {...createForm.register('userId', { required: true })} />
          <Input label="Wallet ID *" {...createForm.register('walletId', { required: true })} />
          <Input label="Montant *" type="number" {...createForm.register('amount', { required: true })} />
          <Input label="Taux (%)" {...createForm.register('interestRate')} />
          <Input label="Échéance *" type="date" {...createForm.register('dueDate', { required: true })} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setIsCreateOpen(false)}>Annuler</Button>
            <Button type="submit" loading={loading}>Soumettre</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!rejectId} onClose={() => setRejectId(null)} title="Rejeter le crédit">
        <Input label="Raison *" value={rejectReason} onChange={(e) => setRejectReason(e.target.value)} />
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="ghost" onClick={() => setRejectId(null)}>Annuler</Button>
          <Button variant="danger" loading={loading} onClick={handleReject}>Rejeter</Button>
        </div>
      </Modal>
    </div>
  );
};
