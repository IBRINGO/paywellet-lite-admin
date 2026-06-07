import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useWallet } from '@/hooks/useWallets';
import { walletApi } from '@/api/walletApi';
import { cryptoApi } from '@/api/cryptoApi';
import { transactionApi } from '@/api/transactionApi';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Table } from '@/components/ui/Table';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { WALLET_STATUS_COLORS } from '@/utils/constants';
import { formatAmount, formatDate } from '@/utils/formatters';
import { useToast } from '@/hooks/useToast';
import { WalletConfig, Certificate, Transaction, WalletStatus } from '@/types';
import { useForm } from 'react-hook-form';
import { FundWalletRequestDto } from '@/types';

export const WalletDetailPage: React.FC = () => {
  const { walletId = '' } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const { data: wallet, loading, error } = useWallet(walletId);
  const [config, setConfig] = useState<WalletConfig | null>(null);
  const [certs, setCerts] = useState<Certificate[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [fundOpen, setFundOpen] = useState(false);
  const [loadingAction, setLoadingAction] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  
  const fundForm = useForm<FundWalletRequestDto>({ 
    defaultValues: { currency: 'MAD', amount: '' } 
  });

  useEffect(() => {
    if (!walletId) return;

    const fetchData = async () => {
      setFetchError(null);
      
      try {
        // 1. Config
        console.log('🔍 Fetching config for wallet:', walletId);
        const configRes = await walletApi.getConfig(walletId);
        setConfig(configRes);
      } catch (err: any) {
        console.error('❌ Config error:', err?.response?.status, err?.message);
        setConfig(null);
      }

      try {
        // 2. Certificates
        console.log('🔍 Fetching certificates for wallet:', walletId);
        const certsRes = await cryptoApi.getCertificatesByWallet(walletId);
        console.log('✅ Certs raw response:', certsRes);
        
        // Gérer différentes structures de réponse
        setCerts(certsRes);
      } catch (err: any) {
        console.error('❌ Certs error:', err?.response?.status, err?.message);
        setCerts([]);
      }

      try {
        // 3. Transactions
        console.log('🔍 Fetching transactions...');
        const txRes = await transactionApi.getAll(0, 10);
        console.log('✅ TX raw response:', txRes);
        
        // Gérer différentes structures : tableau direct, {content: [...]}, {data: [...]}
        let txData: Transaction[] = [];
        if (Array.isArray(txRes)) {
          txData = txRes;
        }
        console.log('✅ TX parsed before filter:', txData);
        
        // Filtrer par walletId
        const filtered = txData.filter((t) => 
          t?.senderWalletId === walletId || t?.receiverWalletId === walletId
        );
        console.log('✅ TX filtered:', filtered);
        setTransactions(filtered);
      } catch (err: any) {
        console.error('❌ TX error:', err?.response?.status, err?.message);
        setTransactions([]);
      }
    };

    fetchData();
  }, [walletId]);

  const handleFund = async (data: FundWalletRequestDto) => {
    setLoadingAction(true);
    try {
      await walletApi.fund(walletId, data);
      addToast({ type: 'success', message: 'Wallet alimenté avec succès' });
      setFundOpen(false);
      // Rafraîchir les données
      window.location.reload();
    } catch (err: any) {
      addToast({ 
        type: 'error', 
        message: err?.response?.data?.message || 'Erreur lors de l\'alimentation' 
      });
    } finally {
      setLoadingAction(false);
    }
  };

  if (loading) return <div className="p-8 text-center">Chargement du wallet...</div>;
  if (error) return <div className="p-8 text-red-600">Erreur: {error}</div>;
  if (!wallet) return <div className="p-8 text-red-600">Wallet introuvable</div>;

  return (
    <div className="space-y-6 p-6">
      <Breadcrumbs items={[
        { label: 'Wallets', path: '/wallets' }, 
        { label: wallet.walletId.slice(0, 8) + '...' }
      ]} />

      {/* Header */}
      <div className="flex items-center justify-between text-gray-800 ">
        <div>
          <h1 className="text-2xl font-bold">Wallet {wallet.walletId.slice(0, 8)}...</h1>
          <div className="mt-1">
            <Badge variant={WALLET_STATUS_COLORS[wallet.status as WalletStatus]}>
              {wallet.status}
            </Badge>
            <span className="ml-2 text-sm text-gray-500">{wallet.currency}</span>
          </div>
        </div>
        <div className="flex gap-2">
          <Button variant="ghost" onClick={() => navigate('/wallets')}>
            ← Retour
          </Button>
          <Button onClick={() => setFundOpen(true)}>💰 Alimenter</Button>
          <Button variant="outline" onClick={() => navigate(`/wallets/${walletId}/config`)}>
            ⚙️ Configurer
          </Button>
        </div>
      </div>

      {/* Soldes */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-500">Solde Online</p>
            <p className="text-2xl font-bold text-blue-600">{formatAmount(wallet.onlineBalance)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-500">Solde Offline</p>
            <p className="text-2xl font-bold text-amber-600">{formatAmount(wallet.offlineBalance)}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <p className="text-sm text-gray-500">En attente</p>
            <p className="text-2xl font-bold text-purple-600">{formatAmount(wallet.pendingBalance)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Configuration */}
      {config ? (
        <Card>
          <CardHeader>
            <h3 className="font-semibold text-lg">⚙️ Configuration active</h3>
          </CardHeader>
          <CardContent className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-500">
            <div className="p-3 bg-gray-50 rounded">
              <p className="text-gray-600">Limite journalière</p>
              <p className="font-semibold">{formatAmount(config.dailySpendingLimit)}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded">
              <p className="text-gray-600">Limite mensuelle</p>
              <p className="font-semibold">{formatAmount(config.monthlySpendingLimit)}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded">
              <p className="text-gray-600">Max par transaction</p>
              <p className="font-semibold">{formatAmount(config.maxSingleTransaction)}</p>
            </div>
            <div className="p-3 bg-gray-50 rounded">
              <p className="text-gray-600">Max offline</p>
              <p className="font-semibold">{formatAmount(config.maxOfflineBalance)}</p>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
          <CardContent className="py-6 text-center text-gray-500">
            Aucune configuration trouvée
          </CardContent>
        </Card>
      )}

      {/* Transactions */}
      <Card>
        <CardHeader className="flex justify-between items-center">
          <h3 className="font-semibold text-lg">📈 Transactions récentes</h3>
          <Button variant="ghost" size="sm" onClick={() => navigate('/transactions')}>
            Voir tout →
          </Button>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <div className="py-8 text-center text-gray-500">
              Aucune transaction pour ce wallet
            </div>
          ) : (
            <Table
              columns={[
                { key: 'transactionId', header: 'ID', render: (v) => String(v).slice(0, 8) + '...' },
                { key: 'type', header: 'Type' },
                { key: 'requestedAmount', header: 'Montant demandé', render: (v) => formatAmount(v) },
                { key: 'transferredAmount', header: 'Montant transféré', render: (v) => formatAmount(v) },
                { key: 'status', header: 'Statut' },
                { key: 'initiatedAt', header: 'Date', render: (v) => formatDate(v) },
              ]}
              data={transactions}
            />
          )}
        </CardContent>
      </Card>

      {/* Certificats */}
      <Card>
        <CardHeader>
          <h3 className="font-semibold text-lg">🔐 Certificats</h3>
        </CardHeader>
        <CardContent>
          {certs.length === 0 ? (
            <div className="py-8 text-center text-gray-500">
              Aucun certificat pour ce wallet
            </div>
          ) : (
            <Table
              columns={[
                { key: 'certificateId', header: 'ID', render: (v) => String(v).slice(0, 8) + '...' },
                { key: 'status', header: 'Statut' },
                { key: 'issuedAt', header: 'Émis le', render: (v) => formatDate(v) },
                { key: 'expiresAt', header: 'Expire le', render: (v) => formatDate(v) },
              ]}
              data={certs}
            />
          )}
        </CardContent>
      </Card>

      {/* Modal Alimenter */}
      <Modal isOpen={fundOpen} onClose={() => setFundOpen(false)} title="💰 Alimenter le wallet">
        <form onSubmit={fundForm.handleSubmit(handleFund)} className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1">Montant</label>
            <Input 
              type="number" 
              step="0.01" 
              placeholder="0.00"
              {...fundForm.register('amount', { 
                required: 'Montant requis',
                min: { value: 0.01, message: 'Montant minimum 0.01' }
              })} 
            />
            {fundForm.formState.errors.amount && (
              <p className="text-red-500 text-sm mt-1">
                {fundForm.formState.errors.amount.message}
              </p>
            )}
          </div>
          
          <div>
            <label className="block text-sm font-medium mb-1">Devise</label>
            <select 
              className="w-full border rounded px-3 py-2"
              {...fundForm.register('currency')}
            >
              <option value="MAD">MAD</option>
              <option value="EUR">EUR</option>
              <option value="USD">USD</option>
              <option value="XOF">XOF</option>
            </select>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="ghost" onClick={() => setFundOpen(false)}>
              Annuler
            </Button>
            <Button type="submit" loading={loadingAction}>
              Confirmer
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};