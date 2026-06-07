import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { tokenConfigApi } from '@/api/tokenConfigApi';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Table } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { formatDate } from '@/utils/formatters';
import { useToast } from '@/hooks/useToast';
import {
  WalletType,
  TokenAllocationConfig,
  TokenAllocationConfigRequestDto,
  TokenDenomination,
  TokenDenominationRequestDto,
} from '@/types';

const WALLET_TYPES: WalletType[] = ['GOLD', 'SILVER', 'BASIC'];

export const TokenConfigPage: React.FC = () => {
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState<'config' | 'denominations'>('config');
  const [selectedType, setSelectedType] = useState<WalletType | 'ALL'>('ALL');
  const [configs, setConfigs] = useState<TokenAllocationConfig[]>([]);
  const [denominations, setDenominations] = useState<TokenDenomination[]>([]);
  const [isConfigOpen, setIsConfigOpen] = useState(false);
  const [isDenomOpen, setIsDenomOpen] = useState(false);
  const [editingConfig, setEditingConfig] = useState<TokenAllocationConfig | null>(null);
  const [deleteConfigId, setDeleteConfigId] = useState<string | null>(null);
  const [deleteDenomId, setDeleteDenomId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const configForm = useForm<TokenAllocationConfigRequestDto>();
  const denomForm = useForm<TokenDenominationRequestDto>({ defaultValues: { currencyCode: 'MAD', priorityOrder: 1 } });

  const allowOverpayment = configForm.watch('allowOverpayment');

  const loadConfigs = async () => {
    try {
      const allConfigs = await tokenConfigApi.getAll();
      setConfigs(allConfigs);
    } catch (error) {
      addToast({ type: 'error', message: 'Erreur chargement configurations' });
    }
  };

  const loadDenominations = () => tokenConfigApi.getAllDenominations().then(setDenominations);

  useEffect(() => {
    if (activeTab === 'config') loadConfigs();
    else loadDenominations();
  }, [activeTab]);

  const handleSaveConfig = async (data: TokenAllocationConfigRequestDto) => {
    setLoading(true);
    try {
      if (editingConfig) {
        await tokenConfigApi.updateById(editingConfig.configId, data);
        addToast({ type: 'success', message: 'Configuration mise à jour' });
      } else {
        await tokenConfigApi.create(data);
        addToast({ type: 'success', message: 'Configuration créée' });
      }
      setIsConfigOpen(false);
      setEditingConfig(null);
      configForm.reset();
      loadConfigs();
    } catch (error) {
      addToast({ type: 'error', message: 'Erreur sauvegarde' });
    } finally {
      setLoading(false);
    }
  };

  const handleEditConfig = (config: TokenAllocationConfig) => {
    setEditingConfig(config);
    configForm.reset({
      configName: config.configName,
      walletType: config.walletType,
      densityThreshold: config.densityThreshold,
      slidingWindowSize: config.slidingWindowSize,
      maxTokenCount: config.maxTokenCount,
      minSingleTokenValue: config.minSingleTokenValue,
      maxSingleTokenValue: config.maxSingleTokenValue,
      maxTransfersPerToken: config.maxTransfersPerToken,
      tokenLifetimeHours: config.tokenLifetimeHours,
      allowOverpayment: config.allowOverpayment,
      maxOverpaymentThreshold: config.maxOverpaymentThreshold,
      denominationIds: config.denominations.map((d) => d.denominationId),
    });
    setIsConfigOpen(true);
  };

  const handleDeleteConfig = async () => {
    if (!deleteConfigId) return;
    setLoading(true);
    try {
      await tokenConfigApi.delete(deleteConfigId);
      addToast({ type: 'success', message: 'Configuration supprimée' });
      setDeleteConfigId(null);
      loadConfigs();
    } catch (error) {
      addToast({ type: 'error', message: 'Erreur suppression' });
    } finally {
      setLoading(false);
    }
  };

  const handleOpenCreateConfig = () => {
    setEditingConfig(null);
    configForm.reset({
      walletType: selectedType === 'ALL' ? 'BASIC' : selectedType,
    });
    setIsConfigOpen(true);
  };

  const handleCreateDenom = async (data: TokenDenominationRequestDto) => {
    const duplicate = denominations.some((d) => d.value === data.value && d.currencyCode === data.currencyCode);
    if (duplicate) {
      addToast({ type: 'error', message: 'Cette valeur existe déjà' });
      return;
    }
    setLoading(true);
    try {
      await tokenConfigApi.createDenomination(data);
      addToast({ type: 'success', message: 'Dénomination créée' });
      setIsDenomOpen(false);
      denomForm.reset({ currencyCode: 'MAD', priorityOrder: 1 });
      loadDenominations();
    } catch {
      addToast({ type: 'error', message: 'Erreur' });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleDenom = async (id: string, isActive: boolean) => {
    await tokenConfigApi.toggleDenomination(id, isActive);
    loadDenominations();
    addToast({ type: 'success', message: isActive ? 'Activée' : 'Désactivée' });
  };

  const handleDeleteDenom = async () => {
    if (!deleteDenomId) return;
    setLoading(true);
    try {
      await tokenConfigApi.deleteDenomination(deleteDenomId);
      addToast({ type: 'success', message: 'Supprimée' });
      setDeleteDenomId(null);
      loadDenominations();
    } catch {
      addToast({ type: 'error', message: 'Erreur' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-gray-600">
      <h1 className="text-2xl font-bold">Configuration Tokens</h1>

      <div className="flex border-b gap-4">
        <button onClick={() => setActiveTab('config')} className={`pb-2 ${activeTab === 'config' ? 'border-b-2 border-primary-700 text-primary-700' : ''}`}>Allocation par type</button>
        <button onClick={() => setActiveTab('denominations')} className={`pb-2 ${activeTab === 'denominations' ? 'border-b-2 border-primary-700 text-primary-700' : ''}`}>Dénominations</button>
      </div>

      {activeTab === 'config' && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex gap-2">
                <Button variant={selectedType === 'ALL' ? 'primary' : 'ghost'} size="sm" onClick={() => setSelectedType('ALL')}>Tous</Button>
                {WALLET_TYPES.map((t) => (
                  <Button key={t} variant={selectedType === t ? 'primary' : 'ghost'} size="sm" onClick={() => setSelectedType(t)}>{t}</Button>
                ))}
              </div>
              <Button onClick={handleOpenCreateConfig}>Créer une configuration</Button>
            </div>
          </CardHeader>
          <CardContent>
            <Table
              columns={[
                { key: 'configId', header: 'ID' },
                { key: 'configName', header: 'Nom' },
                { key: 'walletType', header: 'Type Wallet' },
                { key: 'densityThreshold', header: 'Density Threshold' },
                { key: 'maxTokenCount', header: 'Max Tokens' },
                { key: 'minSingleTokenValue', header: 'Min Value' },
                { key: 'maxSingleTokenValue', header: 'Max Value' },
                { key: 'allowOverpayment', header: 'Surpaiement', render: (v) => v ? 'Oui' : 'Non' },
                { key: 'createdAt', header: 'Créé le', render: (v) => formatDate(v) },
                {
                  key: 'actions',
                  header: 'Actions',
                  render: (_, row: TokenAllocationConfig) => (
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" onClick={() => handleEditConfig(row)}>Modifier</Button>
                      <Button variant="danger" size="sm" onClick={() => setDeleteConfigId(row.configId)}>Supprimer</Button>
                    </div>
                  ),
                },
              ]}
              data={selectedType === 'ALL' ? configs : configs.filter((c) => c.walletType === selectedType)}
            />
          </CardContent>
        </Card>
      )}

      {activeTab === 'denominations' && (
        <Card>
          <CardHeader className="flex justify-between">
            <span className="font-semibold">Dénominations</span>
            <Button onClick={() => setIsDenomOpen(true)}>Créer une dénomination</Button>
          </CardHeader>
          <CardContent>
            <Table
              columns={[
                { key: 'denominationId', header: 'ID' },
                { key: 'value', header: 'Valeur', render: (v, row) => `${v} ${row.currencyCode}` },
                { key: 'priorityOrder', header: 'Priorité' },
                { key: 'isActive', header: 'Statut', render: (v) => <Badge variant={v ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>{v ? 'ACTIVE' : 'INACTIVE'}</Badge> },
                { key: 'createdAt', header: 'Créé', render: (v) => formatDate(v) },
                {
                  key: 'actions',
                  header: 'Actions',
                  render: (_, row: TokenDenomination) => (
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm" onClick={() => handleToggleDenom(row.denominationId, !row.isActive)}>
                        {row.isActive ? 'Désactiver' : 'Activer'}
                      </Button>
                      <Button variant="danger" size="sm" onClick={() => setDeleteDenomId(row.denominationId)}>Supprimer</Button>
                    </div>
                  ),
                },
              ]}
              data={denominations}
            />
          </CardContent>
        </Card>
      )}

      <Modal isOpen={isConfigOpen} onClose={() => setIsConfigOpen(false)} title={editingConfig ? 'Modifier configuration' : 'Nouvelle configuration'}>
        <form onSubmit={configForm.handleSubmit(handleSaveConfig)} className="grid grid-cols-2 gap-4">
          <Input label="Nom config" {...configForm.register('configName', { required: true })} />
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Type Wallet</label>
            <select
              {...configForm.register('walletType', { required: true })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white text-gray-600"
            >
              {WALLET_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <Input label="Density threshold" type="number" step="0.01" {...configForm.register('densityThreshold', { required: true })} />
          <Input label="Sliding window" type="number" {...configForm.register('slidingWindowSize', { valueAsNumber: true })} />
          <Input label="Max token count" type="number" {...configForm.register('maxTokenCount', { valueAsNumber: true })} />
          <Input label="Min token value" {...configForm.register('minSingleTokenValue')} />
          <Input label="Max token value" {...configForm.register('maxSingleTokenValue')} />
          <Input label="Max transfers/token" type="number" {...configForm.register('maxTransfersPerToken', { valueAsNumber: true })} />
          <Input label="Lifetime (h)" type="number" {...configForm.register('tokenLifetimeHours', { valueAsNumber: true })} />
          <label className="flex items-center gap-2 col-span-2 text-gray-600">
            <input type="checkbox" {...configForm.register('allowOverpayment')} /> Autoriser surpaiement
          </label>
          {allowOverpayment && (
            <Input label="Seuil surpaiement max" {...configForm.register('maxOverpaymentThreshold')} />
          )}
          <div className="col-span-2">
            <p className="text-sm font-medium mb-2">Dénominations actives (IDs)</p>
            <div className="flex flex-wrap gap-2">
              {denominations.filter((d) => d.isActive).map((d) => (
                <label key={d.denominationId} className="flex items-center gap-1 text-sm border px-2 py-1 rounded text-gray-600">
                  <input type="checkbox" value={d.denominationId} {...configForm.register('denominationIds')} />
                  {d.value} {d.currencyCode}
                </label>
              ))}
            </div>
          </div>
          <div className="col-span-2 flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setIsConfigOpen(false)}>Annuler</Button>
            <Button type="submit" loading={loading}>{editingConfig ? 'Mettre à jour' : 'Créer'}</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isDenomOpen} onClose={() => setIsDenomOpen(false)} title="Nouvelle dénomination">
        <form onSubmit={denomForm.handleSubmit(handleCreateDenom)} className="space-y-3">
          <Input label="Valeur (entier) *" type="number" step="1" {...denomForm.register('value', { required: true, min: 1 })} />
          <Input label="Devise" {...denomForm.register('currencyCode')} />
          <Input label="Ordre priorité" type="number" {...denomForm.register('priorityOrder', { valueAsNumber: true })} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setIsDenomOpen(false)}>Annuler</Button>
            <Button type="submit" loading={loading}>Créer</Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal isOpen={!!deleteConfigId} onClose={() => setDeleteConfigId(null)} onConfirm={handleDeleteConfig} title="Supprimer" message="Supprimer cette configuration ?" loading={loading} />
      <ConfirmModal isOpen={!!deleteDenomId} onClose={() => setDeleteDenomId(null)} onConfirm={handleDeleteDenom} title="Supprimer" message="Supprimer cette dénomination ?" loading={loading} />
    </div>
  );
};
