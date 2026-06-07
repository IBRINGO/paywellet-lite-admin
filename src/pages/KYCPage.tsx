import React, { useState } from 'react';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { KYC_STATUS_COLORS } from '@/utils/constants';
import { useToast } from '@/hooks/useToast';
import { KYCStatus } from '@/types';

const mockKyc = [
  { kycId: 'k1', userId: '3', userName: 'Mohammed Alami', status: 'PENDING' as KYCStatus, documentType: 'CIN', cardNumber: 'MA345678' },
  { kycId: 'k2', userId: '4', userName: 'Amina Tazi', status: 'VERIFIED' as KYCStatus, documentType: 'CIN', cardNumber: 'AT901234' },
];

export const KYCPage: React.FC = () => {
  const { addToast } = useToast();
  const [items, setItems] = useState(mockKyc);
  const [selected, setSelected] = useState<(typeof mockKyc)[0] | null>(null);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(false);

  const handleDecision = (status: 'VERIFIED' | 'REJECTED') => {
    if (!selected) return;
    setLoading(true);
    setTimeout(() => {
      setItems((prev) => prev.map((i) => (i.kycId === selected.kycId ? { ...i, status } : i)));
      addToast({ type: 'success', message: status === 'VERIFIED' ? 'KYC validé' : 'KYC rejeté' });
      setSelected(null);
      setComment('');
      setLoading(false);
    }, 400);
  };

  const steps: KYCStatus[] = ['PENDING', 'VERIFIED', 'REJECTED'];

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: 'Utilisateurs', path: '/users' }, { label: 'Pipeline KYC' }]} />
      <h1 className="text-2xl font-bold">Pipeline KYC</h1>

      <div className="flex items-center justify-center gap-4 py-4">
        {steps.map((step, i) => (
          <React.Fragment key={step}>
            <div className={`px-4 py-2 rounded-full text-sm font-medium ${KYC_STATUS_COLORS[step]}`}>{step}</div>
            {i < steps.length - 1 && <span className="text-gray-400">→</span>}
          </React.Fragment>
        ))}
      </div>

      <div className="grid gap-4">
        {items.map((item) => (
          <Card key={item.kycId}>
            <CardContent className="pt-6 flex items-center justify-between">
              <div>
                <p className="font-medium">{item.userName}</p>
                <p className="text-sm text-gray-500">{item.documentType} — {item.cardNumber}</p>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant={KYC_STATUS_COLORS[item.status]}>{item.status}</Badge>
                {item.status === 'PENDING' && (
                  <Button size="sm" onClick={() => setSelected(item)}>Examiner</Button>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Modal isOpen={!!selected} onClose={() => setSelected(null)} title="Vérification KYC" size="lg">
        {selected && (
          <div className="space-y-4">
            <p className="font-medium">{selected.userName}</p>
            <div className="grid grid-cols-3 gap-4">
              {['Selfie', 'CIN Recto', 'CIN Verso'].map((label) => (
                <div key={label} className="border rounded-lg p-4 bg-gray-50 text-center text-gray-500 h-32 flex items-center justify-center">
                  {label} (aperçu)
                </div>
              ))}
            </div>
            <Input label="Commentaire" value={comment} onChange={(e) => setComment(e.target.value)} />
            <div className="flex justify-end gap-2">
              <Button variant="danger" loading={loading} onClick={() => handleDecision('REJECTED')}>Rejeter</Button>
              <Button loading={loading} onClick={() => handleDecision('VERIFIED')}>Valider</Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
