import React, { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useUser } from '@/hooks/useUsers';
import { useUserWallets } from '@/hooks/useWallets';
import { useTransactions } from '@/hooks/useTransactions';
import { userApi } from '@/api/userApi';
import { auditApi } from '@/api/auditApi';
import { riskProfilesApi } from '@/api/riskApi';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { Card, CardContent } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Table } from '@/components/ui/Table';
import { ACCOUNT_STATUS_COLORS, KYC_STATUS_COLORS } from '@/utils/constants';
import { formatPhoneNumber, formatDate, formatAmount } from '@/utils/formatters';
import { useToast } from '@/hooks/useToast';
import { AccountStatus, AuditLog, RiskProfile } from '@/types';

type Tab = 'profil' | 'wallet' | 'transactions' | 'audit' | 'risque';

export const UserDetailPage: React.FC = () => {
  const { userId = '' } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [tab, setTab] = useState<Tab>('profil');
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [riskProfile, setRiskProfile] = useState<RiskProfile | null>(null);
  const [loading, setLoading] = useState(false);

  const { data: user, loading: userLoading, error } = useUser(userId);
  const { data: wallets } = useUserWallets(userId);
  const { data: txData } = useTransactions(0, 5, {});

  const userTransactions = txData?.filter(
    (t) => wallets?.some((w) => w.walletId === t.senderWalletId || w.walletId === t.receiverWalletId)
  ) || [];

  React.useEffect(() => {
    if (tab === 'audit' && userId) {
      auditApi.getByActor(userId).then(setAuditLogs);
    }
    if (tab === 'risque' && userId) {
      riskProfilesApi.getAll().then((profiles) => {
        setRiskProfile(profiles.find((p) => p.userId === userId) || null);
      });
    }
  }, [tab, userId]);

  const handleStatus = async (status: AccountStatus) => {
    setLoading(true);
    try {
      await userApi.updateStatus(userId, status);
      addToast({ type: 'success', message: `Statut: ${status}` });
    } catch {
      addToast({ type: 'error', message: 'Erreur' });
    } finally {
      setLoading(false);
    }
  };

  if (userLoading) return <div>Chargement...</div>;
  if (error || !user) return <div className="text-red-600">Utilisateur introuvable</div>;

  const tabs: { id: Tab; label: string }[] = [
    { id: 'profil', label: 'Profil' },
    { id: 'wallet', label: 'Wallets' },
    { id: 'transactions', label: 'Transactions' },
    { id: 'audit', label: 'Audit' },
    { id: 'risque', label: 'Risque' },
  ];

  return (
    <div className="space-y-6 text-gray-600">
      <Breadcrumbs
        items={[
          { label: 'Utilisateurs', path: '/users' },
          { label: `${user.firstName} ${user.lastName}` },
        ]}
      />

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">{user.firstName} {user.lastName}</h1>
          <p className="text-gray-600">{formatPhoneNumber(user.phoneNumber)}</p>
        </div>
        <div className="flex gap-2">
          <Badge variant={ACCOUNT_STATUS_COLORS[user.status]}>{user.status}</Badge>
          <Badge variant={KYC_STATUS_COLORS[user.kycVerificationStatus]}>{user.kycVerificationStatus}</Badge>
          {user.status === 'ACTIVE' && (
            <Button variant="secondary" size="sm" loading={loading} onClick={() => handleStatus('SUSPENDED')}>
              Suspendre
            </Button>
          )}
          {user.status === 'SUSPENDED' && (
            <Button variant="primary" size="sm" loading={loading} onClick={() => handleStatus('ACTIVE')}>
              Réactiver
            </Button>
          )}
          <Link to="/users/kyc">
            <Button variant="ghost" size="sm">Pipeline KYC</Button>
          </Link>
        </div>
      </div>

      <div className="flex border-b border-gray-200 gap-4">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`pb-2 px-2 ${tab === t.id ? 'border-b-2 border-primary-700 text-primary-700 font-medium' : 'text-gray-600'}`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'profil' && (
        <Card>
          <CardContent className="pt-6 grid grid-cols-2 gap-4">
            <div><span className="text-gray-700">Email</span><p>{user.email}</p></div>
            <div><span className="text-gray-700">CIN</span><p>{user.nationalIdNumber}</p></div>
            <div><span className="text-gray-700">Rôle</span><p>{user.role}</p></div>
            <div><span className="text-gray-700">Inscription</span><p>{formatDate(user.registrationTimestamp)}</p></div>
            <div><span className="text-gray-700">Dernière connexion</span><p>{formatDate(user.lastLogin)}</p></div>
            <div><span className="text-gray-700">Tentatives échouées</span><p>{user.failedLoginAttempts}</p></div>
            {user.lockedUntil && (
              <div className="col-span-2 text-orange-600">Verrouillé jusqu&apos;au {formatDate(user.lockedUntil)}</div>
            )}
          </CardContent>
        </Card>
      )}

      {tab === 'wallet' && (
        <Card>
          <CardContent className="pt-6">
            <Table
              columns={[
                { key: 'walletId', header: 'ID' },
                { key: 'status', header: 'Statut' },
                { key: 'onlineBalance', header: 'Solde online', render: (v) => formatAmount(v) },
                { key: 'offlineBalance', header: 'Solde offline', render: (v) => formatAmount(v) },
                { key: 'currency', header: 'Devise' },
                {
                  key: 'actions',
                  header: '',
                  render: (_, row) => (
                    <Button variant="ghost" size="sm" onClick={() => navigate(`/wallets/${row.walletId}`)}>
                      Voir
                    </Button>
                  ),
                },
              ]}
              data={wallets || []}
            />
          </CardContent>
        </Card>
      )}

      {tab === 'transactions' && (
        <Card>
          <CardContent className="pt-6">
            <Table
              columns={[
                { key: 'transactionId', header: 'ID' },
                { key: 'type', header: 'Type' },
                { key: 'requestedAmount', header: 'Montant', render: (v) => formatAmount(v) },
                { key: 'status', header: 'Statut' },
                { key: 'initiatedAt', header: 'Date', render: (v) => formatDate(v) },
              ]}
              data={userTransactions}
            />
          </CardContent>
        </Card>
      )}

      {tab === 'audit' && (
        <Card>
          <CardContent className="pt-6">
            <Table
              columns={[
                { key: 'eventType', header: 'Événement' },
                { key: 'action', header: 'Action' },
                { key: 'targetId', header: 'Cible' },
                { key: 'timestamp', header: 'Date', render: (v) => formatDate(v) },
              ]}
              data={auditLogs}
            />
          </CardContent>
        </Card>
      )}

      {tab === 'risque' && (
        <Card>
          <CardContent className="pt-6">
            {riskProfile ? (
              <div className="grid grid-cols-2 gap-4">
                <div><span className="text-gray-700">Score</span><p className="text-3xl font-bold">{riskProfile.score}/100</p></div>
                <div><span className="text-gray-700">Niveau</span><p className="text-xl font-semibold">{riskProfile.level}</p></div>
                <div><span className="text-gray-700">Double dépense</span><p>{riskProfile.doubleSpendCount}</p></div>
                <div><span className="text-gray-700">Tx échouées</span><p>{riskProfile.failedTxCount}</p></div>
                <div><span className="text-gray-700">Défauts</span><p>{riskProfile.defaultCount}</p></div>
                <div>
                  <Link to="/risk/fraud">
                    <Button variant="ghost" size="sm">Voir alertes fraude</Button>
                  </Link>
                </div>
              </div>
            ) : (
              <p className="text-gray-600">Aucun profil risque associé</p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};
