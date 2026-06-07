import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { walletApi } from '@/api/walletApi';
import { Card, CardContent } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { WALLET_TYPE_LABELS } from '@/utils/constants';
import { formatAmount } from '@/utils/formatters';
import { useToast } from '@/hooks/useToast';
import { WalletConfig, WalletConfigCreateRequestDto, WalletConfigUpdateRequestDto, WalletType } from '@/types';

export const WalletConfigPage: React.FC = () => {
  const { addToast } = useToast();
  const [configs, setConfigs] = useState<WalletConfig[]>([]);
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editConfig, setEditConfig] = useState<WalletConfig | null>(null);
  const [deprecateId, setDeprecateId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const createForm = useForm<WalletConfigCreateRequestDto>({ defaultValues: { walletType: 'BASIC', allowTokenTransfer: true, allowMerchantPayment: true } });
  const editForm = useForm<WalletConfigUpdateRequestDto>();

  const load = () => walletApi.getAllConfigs().then(setConfigs);
  useEffect(() => { load(); }, []);

  const handleCreate = async (data: WalletConfigCreateRequestDto) => {
    setLoading(true);
    try {
      await walletApi.createConfig(data);
      addToast({ type: 'success', message: 'Configuration créée' });
      setIsCreateOpen(false);
      createForm.reset();
      load();
    } catch {
      addToast({ type: 'error', message: 'Erreur' });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = async (data: WalletConfigUpdateRequestDto) => {
    if (!editConfig) return;
    setLoading(true);
    try {
      await walletApi.updateConfig(editConfig.configId, data);
      addToast({ type: 'success', message: 'Configuration mise à jour' });
      setEditConfig(null);
      load();
    } catch {
      addToast({ type: 'error', message: 'Erreur' });
    } finally {
      setLoading(false);
    }
  };

  const handleDeprecate = async () => {
    if (!deprecateId) return;
    setLoading(true);
    try {
      await walletApi.deprecateConfig(deprecateId);
      addToast({ type: 'success', message: 'Configuration dépréciée' });
      setDeprecateId(null);
      load();
    } catch {
      addToast({ type: 'error', message: 'Erreur' });
    } finally {
      setLoading(false);
    }
  };

  const configFields = (form: typeof createForm) => (
    <>
      <Input label="Limite journalière" {...form.register('dailySpendingLimit')} />
      <Input label="Limite mensuelle" {...form.register('monthlySpendingLimit')} />
      <Input label="Max transaction" {...form.register('maxSingleTransaction')} />
      <Input label="Max solde offline" {...form.register('maxOfflineBalance')} />
      <Input label="Rotation clés (jours)" type="number" {...form.register('keyRotationPeriodDays', { valueAsNumber: true })} />
      <Input label="PIN max tentatives" type="number" {...form.register('pinMaxAttempts', { valueAsNumber: true })} />
      <Input label="Timeout offline (min)" type="number" {...form.register('offlineTransactionTimeoutMinutes', { valueAsNumber: true })} />
      <label className="flex items-center gap-2"><input type="checkbox" {...form.register('requiresBiometricForOffline')} /> Biométrie offline</label>
      <label className="flex items-center gap-2"><input type="checkbox" {...form.register('allowTokenTransfer')} /> Transfert tokens</label>
      <label className="flex items-center gap-2"><input type="checkbox" {...form.register('allowMerchantPayment')} /> Paiement marchand</label>
    </>
  );

  return (
    <div className="space-y-6 text-gray-600">
      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">Configuration Wallets</h1>
        <Button onClick={() => setIsCreateOpen(true)}>Nouvelle configuration</Button>
      </div>

      <Card>
        <CardContent className="pt-6">
          <Table
            columns={[
              { key: 'configId', header: 'ID' },
              { key: 'walletType', header: 'Type', render: (v) => WALLET_TYPE_LABELS[v as WalletType] },
              { key: 'dailySpendingLimit', header: 'Limite/jour', render: (v) => formatAmount(v) },
              { key: 'status', header: 'Statut', render: (v) => <Badge variant={v === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>{v}</Badge> },
              {
                key: 'actions',
                header: 'Actions',
                render: (_, row: WalletConfig) => (
                  <div className="flex gap-1">
                    <Button variant="ghost" size="sm" onClick={() => { setEditConfig(row); editForm.reset(row); }}>Modifier</Button>
                    {row.status === 'ACTIVE' && (
                      <Button variant="danger" size="sm" onClick={() => setDeprecateId(row.configId)}>Déprécier</Button>
                    )}
                  </div>
                ),
              },
            ]}
            data={configs}
          />
        </CardContent>
      </Card>

      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Créer configuration" size="lg">
        <form onSubmit={createForm.handleSubmit(handleCreate)} className="space-y-3">
          <Select label="Type wallet" options={[{ value: 'BASIC', label: 'Basic' }, { value: 'GOLD', label: 'Gold' }, { value: 'SILVER', label: 'Silver' }]} {...createForm.register('walletType')} />
          {configFields(createForm)}
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setIsCreateOpen(false)}>Annuler</Button>
            <Button type="submit" loading={loading}>Créer</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!editConfig} onClose={() => setEditConfig(null)} title="Modifier configuration" size="lg">
        <form onSubmit={editForm.handleSubmit(handleEdit)} className="space-y-3">
          <Input label="Limite journalière" {...editForm.register('dailySpendingLimit')} />
          <Input label="Limite mensuelle" {...editForm.register('monthlySpendingLimit')} />
          <Input label="Max transaction" {...editForm.register('maxSingleTransaction')} />
          <Input label="Max solde offline" {...editForm.register('maxOfflineBalance')} />
          <Input label="Rotation clés (jours)" type="number" {...editForm.register('keyRotationPeriodDays', { valueAsNumber: true })} />
          <label className="flex items-center gap-2"><input type="checkbox" {...editForm.register('allowTokenTransfer')} /> Transfert tokens</label>
          <label className="flex items-center gap-2"><input type="checkbox" {...editForm.register('allowMerchantPayment')} /> Paiement marchand</label>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setEditConfig(null)}>Annuler</Button>
            <Button type="submit" loading={loading}>Enregistrer</Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal isOpen={!!deprecateId} onClose={() => setDeprecateId(null)} onConfirm={handleDeprecate} title="Déprécier" message="Cette configuration ne sera plus utilisable pour de nouveaux wallets." loading={loading} />
    </div>
  );
};
