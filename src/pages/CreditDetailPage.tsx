import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { creditApi } from '@/api/creditApi';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatAmount, formatDate } from '@/utils/formatters';
import { useToast } from '@/hooks/useToast';
import { Credit, CreditStatus } from '@/types';

const statusColors: Record<string, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  APPROVED: 'bg-blue-100 text-blue-800',
  ACTIVE: 'bg-green-100 text-green-800',
  REPAID: 'bg-gray-100 text-gray-800',
  REJECTED: 'bg-red-100 text-red-800',
  OVERDUE: 'bg-red-100 text-red-800',
};

const pipeline: CreditStatus[] = ['PENDING', 'APPROVED', 'ACTIVE', 'REPAID'];

export const CreditDetailPage: React.FC = () => {
  const { creditId = '' } = useParams();
  const { addToast } = useToast();
  const [credit, setCredit] = useState<Credit | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    creditApi.getById(creditId).then(setCredit).catch(() => setCredit(null));
  }, [creditId]);

  const handleRemind = async () => {
    setLoading(true);
    try {
      await creditApi.remind(creditId);
      addToast({ type: 'success', message: 'Relance envoyée' });
    } catch {
      addToast({ type: 'error', message: 'Impossible de relancer' });
    } finally {
      setLoading(false);
    }
  };

  if (!credit) return <div>Chargement...</div>;

  const currentIdx = pipeline.indexOf(credit.status);

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: 'Crédits', path: '/credits' }, { label: credit.creditId }]} />

      <div className="flex items-center gap-4">
        <h1 className="text-2xl font-bold">Crédit {credit.creditId}</h1>
        <Badge variant={statusColors[credit.status]}>{credit.status}</Badge>
      </div>

      <div className="flex items-center justify-center gap-2 py-4">
        {pipeline.map((step, i) => (
          <React.Fragment key={step}>
            <div className={`px-3 py-1 rounded text-sm ${i <= currentIdx ? 'bg-primary-700 text-white' : 'bg-gray-200'}`}>{step}</div>
            {i < pipeline.length - 1 && <span>→</span>}
          </React.Fragment>
        ))}
        {credit.status === 'REJECTED' && <span className="text-red-600 ml-4">REJECTED</span>}
        {credit.status === 'OVERDUE' && <span className="text-red-600 ml-4">OVERDUE</span>}
      </div>

      <Card>
        <CardContent className="pt-6 grid grid-cols-2 gap-4">
          <div><span className="text-gray-500">Montant</span><p className="text-xl font-bold">{formatAmount(credit.amount)}</p></div>
          <div><span className="text-gray-500">Taux</span><p>{credit.interestRate}%</p></div>
          <div><span className="text-gray-500">Échéance</span><p>{formatDate(credit.dueDate)}</p></div>
          <div><span className="text-gray-500">Remboursé</span><p>{formatAmount(credit.repaidAmount)}</p></div>
          <div><span className="text-gray-500">Restant</span><p>{formatAmount(credit.remainingAmount)}</p></div>
          <div><span className="text-gray-500">User</span><p>{credit.userId}</p></div>
        </CardContent>
      </Card>

      {credit.status === 'OVERDUE' && (
        <Button loading={loading} onClick={handleRemind}>Envoyer relance</Button>
      )}
    </div>
  );
};
