import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { walletApi } from '@/api/walletApi';
import { userApi } from '@/api/userApi';
import { usePendingWallets } from '@/hooks/useWallets';
import { Card, CardContent } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { WALLET_STATUS_COLORS, WALLET_TYPE_COLORS, WALLET_TYPE_LABELS } from '@/utils/constants';
import { formatAmount, formatDate } from '@/utils/formatters';
import { useToast } from '@/hooks/useToast';
import {
  Wallet,
  WalletStatus,
  WalletType,
  CreateWalletRequestDto,
  RegisterRequestDto,
  WalletConfigUpdateRequestDto,
  FundWalletRequestDto,
  WalletConfigResponseDto,
} from '@/types';

type WalletRow = Wallet & { userName?: string; type?: WalletType; balance?: string };

export const WalletsPage: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState<'pending' | 'all'>('pending');
  const [allWallets, setAllWallets] = useState<WalletRow[]>([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const { data: pendingWallets, loading, error, refetch } = usePendingWallets();

  const [createMode, setCreateMode] = useState<'A' | 'B'>('A');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [approveModal, setApproveModal] = useState<{ id: string } | null>(null);
  const [rejectModal, setRejectModal] = useState<{ id: string } | null>(null);
  const [configModal, setConfigModal] = useState<Wallet | null>(null);
  const [fundModal, setFundModal] = useState<Wallet | null>(null);
  const [reasonModal, setReasonModal] = useState<{ id: string; action: 'lock' | 'freeze' | 'close' } | null>(null);
  const [confirmClose, setConfirmClose] = useState<string | null>(null);
  const [notes, setNotes] = useState('');
  const [reason, setReason] = useState('');
  const [actionLoading, setActionLoading] = useState(false);
  const [userSearch, setUserSearch] = useState('');
  const [userOptions, setUserOptions] = useState<{ userId: string; label: string }[]>([]);
  const [configs, setConfigs] = useState<WalletConfigResponseDto[]>([]);

  const createWalletForm = useForm<CreateWalletRequestDto & { userId?: string }>({
    defaultValues: { walletType: 'BASIC', walletCurrency: 'MAD' },
  });
  const newUserForm = useForm<RegisterRequestDto>({
    defaultValues: { platform: 'ANDROID', role: 'CUSTOMER', deviceName: 'Admin', hardwareId: 'hw-admin' },
  });
  const configForm = useForm<WalletConfigUpdateRequestDto & { configId?: string }>();
  const fundForm = useForm<FundWalletRequestDto>({ defaultValues: { currency: 'MAD' } });

  useEffect(() => {
    walletApi.getAll().then(setAllWallets);
    walletApi.getAllConfigs().then(setConfigs);
  }, []);

  useEffect(() => {
    if (userSearch.length >= 2) {
      userApi.getAll(0, 20).then((res) => {
        const q = userSearch.toLowerCase();
        setUserOptions(
          res
            .filter(
              (u) =>
                u.firstName.toLowerCase().includes(q) ||
                u.lastName.toLowerCase().includes(q) ||
                u.phoneNumber.includes(q)
            )
            .map((u) => ({ userId: u.userId, label: `${u.firstName} ${u.lastName} (${u.phoneNumber})` }))
        );
      });
    }
  }, [userSearch]);

  const enrichPending = pendingWallets.map((w) => ({
    ...w,
    userName: `User ${w.userId}`,
    type: 'BASIC' as WalletType,
    balance: w.onlineBalance,
  }));

  let displayData: WalletRow[] = activeTab === 'pending' ? enrichPending : allWallets;
  if (statusFilter) displayData = displayData.filter((w) => w.status === statusFilter);
  if (typeFilter) displayData = displayData.filter((w) => (w as WalletRow).type === typeFilter || true);

  const handleApprove = async () => {
    if (!approveModal) return;
    setActionLoading(true);
    try {
      await walletApi.approve(approveModal.id, notes);
      addToast({ type: 'success', message: 'Wallet approuvé' });
      setApproveModal(null);
      setNotes('');
      refetch();
      walletApi.getAll().then(setAllWallets);
    } catch {
      addToast({ type: 'error', message: 'Erreur' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectModal || !reason.trim()) {
      addToast({ type: 'error', message: 'La raison est obligatoire' });
      return;
    }
    setActionLoading(true);
    try {
      await walletApi.reject(rejectModal.id, reason);
      addToast({ type: 'success', message: 'Wallet rejeté' });
      setRejectModal(null);
      setReason('');
      refetch();
    } catch {
      addToast({ type: 'error', message: 'Erreur' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleCreateWallet = async (data: CreateWalletRequestDto ) => {
    setActionLoading(true);
    try {
      let userId = data.userId;
      if (createMode === 'B') {
        const userData = newUserForm.getValues();
        const user = await userApi.create(userData);
        userId = user.userId;
      }
      
      // Créer un objet avec les champs requis pour le DTO
      const walletData: CreateWalletRequestDto = {
        walletType: data.walletType,
        walletCurrency: data.walletCurrency,
        userId: userId!,
        configId: data.configId
      };
      
      console.log("Data : ", walletData);
      console.log("User id : ", userId);
  
      await walletApi.create(walletData); // Correction ici
      addToast({ type: 'success', message: 'Wallet créé (en attente d\'approbation)' });
      setIsCreateOpen(false);
      refetch();
      walletApi.getAll().then(setAllWallets);
    } catch (err) {
      addToast({ type: 'error', message: 'Erreur création wallet ' + err });
    } finally {
      setActionLoading(false);
    }
  };

  const handleConfigure = async (formData: WalletConfigUpdateRequestDto & { configId?: string }) => {
    if (!configModal) return;
    setActionLoading(true);
    try {
      if (formData.configId) {
        const cfg = configs.find((c) => c.configId === formData.configId);
        if (cfg) await walletApi.configure(configModal.walletId, { ...cfg, status: undefined });
      } else {
        await walletApi.configure(configModal.walletId, formData);
      }
      addToast({ type: 'success', message: 'Configuration enregistrée' });
      setConfigModal(null);
    } catch {
      addToast({ type: 'error', message: 'Erreur configuration' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleFund = async (formData: FundWalletRequestDto) => {
    if (!fundModal) return;
    if (parseFloat(formData.amount) <= 0) {
      addToast({ type: 'error', message: 'Montant invalide' });
      return;
    }
    setActionLoading(true);
    try {
      await walletApi.fund(fundModal.walletId, formData);
      addToast({ type: 'success', message: 'Wallet alimenté' });
      setFundModal(null);
      walletApi.getAll().then(setAllWallets);
    } catch {
      addToast({ type: 'error', message: 'Erreur' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleReasonAction = async () => {
    if (!reasonModal || !reason.trim()) return;
    setActionLoading(true);
    try {
      const { id, action } = reasonModal;
      if (action === 'lock') await walletApi.lock(id, reason);
      else if (action === 'freeze') await walletApi.freeze(id, reason);
      else if (action === 'close') await walletApi.close(id, reason);
      addToast({ type: 'success', message: 'Action effectuée' });
      setReasonModal(null);
      setReason('');
      walletApi.getAll().then(setAllWallets);
      refetch();
    } catch {
      addToast({ type: 'error', message: 'Erreur' });
    } finally {
      setActionLoading(false);
    }
  };

  if (loading && activeTab === 'pending') return <div>Chargement...</div>;
  if (error && activeTab === 'pending') return <div>Erreur: {error}</div>;

  return (
    <div className="space-y-6 text-gray-600">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-primary-700">Gestion Wallets</h1>
        <Button onClick={() => setIsCreateOpen(true)}>Créer un wallet</Button>
      </div>

      <div className="flex space-x-4 border-b border-gray-200">
        <button
          onClick={() => setActiveTab('pending')}
          className={`pb-2 px-4 ${activeTab === 'pending' ? 'border-b-2 border-primary-700 text-primary-700' : 'text-gray-600'}`}
        >
          Demandes ({pendingWallets.length})
        </button>
        <button
          onClick={() => setActiveTab('all')}
          className={`pb-2 px-4 ${activeTab === 'all' ? 'border-b-2 border-primary-700 text-primary-700' : 'text-gray-600'}`}
        >
          Tous les wallets
        </button>
      </div>

      {activeTab === 'all' && (
        <div className="flex gap-4">
          <Select
            options={[{ value: '', label: 'Tous statuts' }, ...(['PENDING_APPROVAL', 'ACTIVE', 'LOCKED', 'FROZEN', 'CLOSED'] as WalletStatus[]).map((s) => ({ value: s, label: s }))]}
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-48"
          />
          <Select
            options={[{ value: '', label: 'Tous types' }, { value: 'BASIC', label: 'Basic' }, { value: 'GOLD', label: 'Gold' }, { value: 'SILVER', label: 'Silver' }]}
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="w-48"
          />
        </div>
      )}

      <Card>
        <CardContent className="pt-6">
          <Table
            columns={[
              { key: 'walletId', header: 'ID' },
              { key: 'userId', header: 'Utilisateur' },
              { key: 'status', header: 'Statut', render: (v) => <Badge variant={WALLET_STATUS_COLORS[v as WalletStatus]}>{v}</Badge> },
              { key: 'onlineBalance', header: 'Solde', render: (v) => formatAmount(v) },
              { key: 'currency', header: 'Devise' },
              { key: 'createdAt', header: 'Créé', render: (v) => formatDate(v) },
              {
                key: 'actions',
                header: 'Actions',
                render: (_, row: Wallet) => (
                  <div className="flex flex-wrap gap-1">
                    <Button variant="ghost" size="sm" onClick={() => navigate(`/wallets/${row.walletId}`)}>Voir</Button>
                    {row.status === 'PENDING_APPROVAL' && (
                      <>
                        <Button variant="primary" size="sm" onClick={() => setApproveModal({ id: row.walletId })}>Approuver</Button>
                        <Button variant="danger" size="sm" onClick={() => setRejectModal({ id: row.walletId })}>Rejeter</Button>
                      </>
                    )}
                    {row.status === 'APPROVED' && (
                      <Button variant="primary" size="sm" onClick={async () => { await walletApi.activate(row.walletId); refetch(); addToast({ type: 'success', message: 'Activé' }); }}>Activer</Button>
                    )}
                    {['ACTIVE', 'APPROVED'].includes(row.status) && (
                      <>
                        <Button variant="ghost" size="sm" onClick={() => { setConfigModal(row); configForm.reset(); }}>Configurer</Button>
                        <Button variant="ghost" size="sm" onClick={() => setFundModal(row)}>Alimenter</Button>
                        <Button variant="ghost" size="sm" onClick={() => setReasonModal({ id: row.walletId, action: 'lock' })}>Verrouiller</Button>
                        <Button variant="ghost" size="sm" onClick={() => setReasonModal({ id: row.walletId, action: 'freeze' })}>Geler</Button>
                        <Button variant="danger" size="sm" onClick={() => setConfirmClose(row.walletId)}>Fermer</Button>
                      </>
                    )}
                    {row.status === 'LOCKED' && (
                      <Button variant="primary" size="sm" onClick={async () => { await walletApi.unlock(row.walletId); addToast({ type: 'success', message: 'Déverrouillé' }); refetch(); }}>Déverrouiller</Button>
                    )}
                  </div>
                ),
              },
            ]}
            data={displayData}
          />
        </CardContent>
      </Card>

      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Créer un wallet" size="lg">
        <div className="flex gap-2 mb-4">
          <Button variant={createMode === 'A' ? 'primary' : 'ghost'} size="sm" onClick={() => setCreateMode('A')}>User existant</Button>
          <Button variant={createMode === 'B' ? 'primary' : 'ghost'} size="sm" onClick={() => setCreateMode('B')}>Nouveau user</Button>
        </div>
        <form onSubmit={createWalletForm.handleSubmit(handleCreateWallet)} className="space-y-4">
          {createMode === 'A' ? (
            <>
              <Input label="Rechercher user" value={userSearch} onChange={(e) => setUserSearch(e.target.value)} />
              <Select
                label="Utilisateur"
                options={[{ value: '', label: 'Sélectionner...' }, ...userOptions.map((u) => ({ value: u.userId, label: u.label }))]}
                {...createWalletForm.register('userId', { required: 'Requis' })}
              />
            </>
          ) : (
            <div className="grid grid-cols-2 gap-2">
              <Input label="Prénom" {...newUserForm.register('firstName', { required: true })} />
              <Input label="Nom" {...newUserForm.register('lastName', { required: true })} />
              <Input label="Téléphone" {...newUserForm.register('phoneNumber', { required: true })} />
              <Input label="CIN" {...newUserForm.register('nationalIdNumber', { required: true })} />
              <Input label="Mot de passe" type="password" {...newUserForm.register('password', { required: true })} />
            </div>
          )}
          
          <Select 
            label="Type wallet" 
            options={[
              { value: 'BASIC', label: 'Basic' }, 
              { value: 'GOLD', label: 'Gold' }, 
              { value: 'SILVER', label: 'Silver' }
            ]} 
            {...createWalletForm.register('walletType')} 
          />
          
          <Select 
            label="Devise" 
            options={[
              { value: 'MAD', label: 'MAD' }, 
              { value: 'EUR', label: 'EUR' }
            ]} 
            {...createWalletForm.register('walletCurrency')} 
          />

          <Select 
            label="Configuration par défaut"
            options={[
              { value: '', label: 'Sélectionner une configuration...' },
              ...configs
                .filter((c) => c.status === 'ACTIVE')
                .map((c) => ({
                  value: c.configId,
                  label: `${c.walletType} - ${c.status} | Plafond: ${c.dailySpendingLimit}${c.walletCurrency || 'MAD'}/jour | Max transaction: ${c.maxSingleTransaction}`
                }))
            ]}
            {...createWalletForm.register('configId')}
          />

          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setIsCreateOpen(false)}>Annuler</Button>
            <Button type="submit" loading={actionLoading}>Créer</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!approveModal} onClose={() => setApproveModal(null)} title="Approuver le wallet">
        <Input label="Notes (optionnel)" value={notes} onChange={(e) => setNotes(e.target.value)} />
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="ghost" onClick={() => setApproveModal(null)}>Annuler</Button>
          <Button loading={actionLoading} onClick={handleApprove}>Approuver</Button>
        </div>
      </Modal>

      <Modal isOpen={!!rejectModal} onClose={() => setRejectModal(null)} title="Rejeter le wallet">
        <Input label="Raison *" value={reason} onChange={(e) => setReason(e.target.value)} required />
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="ghost" onClick={() => setRejectModal(null)}>Annuler</Button>
          <Button variant="danger" loading={actionLoading} onClick={handleReject}>Rejeter</Button>
        </div>
      </Modal>

      <Modal isOpen={!!configModal} onClose={() => setConfigModal(null)} title="Configurer le wallet" size="lg">
        <form onSubmit={configForm.handleSubmit(handleConfigure)} className="space-y-3">
          <Select
            label="Configuration existante"
            options={[{ value: '', label: 'Personnalisée' }, ...configs.filter((c) => c.status === 'ACTIVE').map((c) => ({ value: c.configId, label: `${c.walletType} - ${c.configId}` }))]}
            {...configForm.register('configId')}
          />
          <Input label="Limite journalière" {...configForm.register('dailySpendingLimit')} />
          <Input label="Limite mensuelle" {...configForm.register('monthlySpendingLimit')} />
          <Input label="Max transaction" {...configForm.register('maxSingleTransaction')} />
          <Input label="Max solde offline" {...configForm.register('maxOfflineBalance')} />
          <div className="flex gap-4">
            <label className="flex items-center gap-2"><input type="checkbox" {...configForm.register('allowTokenTransfer')} /> Transfert tokens</label>
            <label className="flex items-center gap-2"><input type="checkbox" {...configForm.register('allowMerchantPayment')} /> Paiement marchand</label>
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setConfigModal(null)}>Annuler</Button>
            <Button type="submit" loading={actionLoading}>Enregistrer</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!fundModal} onClose={() => setFundModal(null)} title="Alimenter le wallet">
        <form onSubmit={fundForm.handleSubmit(handleFund)} className="space-y-3">
          <Input label="Montant *" type="number" step="0.01" {...fundForm.register('amount', { required: true, min: 0.01 })} />
          <Select label="Devise" options={[{ value: 'MAD', label: 'MAD' }]} {...fundForm.register('currency')} />
          <Input label="Raison" {...fundForm.register('reason')} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setFundModal(null)}>Annuler</Button>
            <Button type="submit" loading={actionLoading}>Alimenter</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!reasonModal} onClose={() => setReasonModal(null)} title={reasonModal?.action === 'close' ? 'Fermer le wallet' : reasonModal?.action === 'freeze' ? 'Geler le wallet' : 'Verrouiller le wallet'}>
        <Input label="Raison *" value={reason} onChange={(e) => setReason(e.target.value)} />
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="ghost" onClick={() => setReasonModal(null)}>Annuler</Button>
          <Button variant="danger" loading={actionLoading} onClick={handleReasonAction}>Confirmer</Button>
        </div>
      </Modal>

      <ConfirmModal
        isOpen={!!confirmClose}
        onClose={() => setConfirmClose(null)}
        onConfirm={() => { setReasonModal({ id: confirmClose!, action: 'close' }); setConfirmClose(null); }}
        title="Fermer le wallet"
        message="Cette action est définitive. Vous devrez ensuite indiquer une raison."
        confirmLabel="Continuer"
      />
    </div>
  );
};
