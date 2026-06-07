import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users, Wallet, ArrowLeftRight, AlertTriangle } from 'lucide-react';
import { StatsCard } from '@/components/charts/StatsCard';
import { LineChart } from '@/components/charts/LineChart';
import { PieChart } from '@/components/charts/PieChart';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { WALLET_STATUS_COLORS, TRANSACTION_STATUS_COLORS, ALERT_SEVERITY_COLORS } from '@/utils/constants';
import { formatAmount, formatDate } from '@/utils/formatters';
import { userApi } from '@/api/userApi';
import { walletApi } from '@/api/walletApi';
import { transactionApi } from '@/api/transactionApi';
import { riskApi } from '@/api/riskApi';

const transactionVolumeData = [
  { date: 'Lun', volume: 15000 },
  { date: 'Mar', volume: 22000 },
  { date: 'Mer', volume: 18000 },
  { date: 'Jeu', volume: 25000 },
  { date: 'Ven', volume: 30000 },
  { date: 'Sam', volume: 28000 },
  { date: 'Dim', volume: 20000 },
];

const walletStatusData = [
  { name: 'Actif', value: 45 },
  { name: 'En attente', value: 8 },
  { name: 'Verrouillé', value: 3 },
  { name: 'Fermé', value: 2 },
];

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({ users: 0, wallets: 0, volume: '0', alerts: 0 });
  const [recentTx, setRecentTx] = useState<{ id: string; type: string; amount: string; status: string; date: string }[]>([]);
  const [pendingWallets, setPendingWallets] = useState<{ id: string; userId: string; userName: string; type: string; status: string; date: string }[]>([]);
  const [fraudAlerts, setFraudAlerts] = useState<{ id: string; walletId: string; type: string; severity: string; date: string }[]>([]);

  const loadData = useCallback(async () => {
    const [users, wallets, txs, alerts, pending] = await Promise.all([
      userApi.getAll(0, 1),
      walletApi.getAll(),
      transactionApi.getAll(0, 5),
      riskApi.getAllAlerts(0, 5),
      walletApi.getPending(),
    ]);
    const activeWallets = wallets.filter((w) => w.status === 'ACTIVE').length;
    const todayVolume = txs
      .filter((t) => t.status === 'COMPLETED')
      .reduce((s, t) => s + parseFloat(t.transferredAmount || '0'), 0);
    setStats({
      users: users.length,
      wallets: activeWallets,
      volume: String(Math.round(todayVolume)),
      alerts: alerts.data.filter((a) => a.status === 'OPEN').length,
    });
    setRecentTx(
      txs.map((t) => ({
        id: t.transactionId,
        type: t.type,
        amount: t.requestedAmount,
        status: t.status,
        date: t.initiatedAt,
      }))
    );
    setPendingWallets(
      pending.map((w) => ({
        id: w.walletId,
        userId: w.userId,
        userName: `User ${w.userId}`,
        type: 'BASIC',
        status: w.status,
        date: w.createdAt,
      }))
    );
    setFraudAlerts(
      alerts.data.map((a) => ({
        id: a.alertId,
        walletId: a.walletId,
        type: a.alertType,
        severity: a.severity,
        date: a.detectedAt,
      }))
    );
  }, []);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, [loadData]);

  return (
    <div className="space-y-6 text-gray-600">
      <h1 className="text-2xl font-bold text-gray-900">Tableau de bord</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard title="Total Utilisateurs" value={String(stats.users)} change="+12.5%" icon={<Users className="w-6 h-6" />} onClick={() => navigate('/users')} />
        <StatsCard title="Wallets Actifs" value={String(stats.wallets)} change="+8.2%" icon={<Wallet className="w-6 h-6" />} onClick={() => navigate('/wallets')} />
        <StatsCard title="Volume Transactions (Aujourd'hui)" value={`${stats.volume} MAD`} change="+15.3%" icon={<ArrowLeftRight className="w-6 h-6" />} onClick={() => navigate('/transactions')} />
        <StatsCard title="Alertes Fraude" value={String(stats.alerts)} change="-2" icon={<AlertTriangle className="w-6 h-6 text-red-500" />} onClick={() => navigate('/risk/fraud')} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><h3 className="text-lg font-semibold">Volume Transactions (7 jours)</h3></CardHeader>
          <CardContent>
            <LineChart data={transactionVolumeData} dataKey="volume" xAxisKey="date" height={300} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader><h3 className="text-lg font-semibold">Répartition Statuts Wallets</h3></CardHeader>
          <CardContent>
            <PieChart data={walletStatusData} dataKey="value" nameKey="name" height={300} />
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader><h3 className="text-lg font-semibold">Dernières Transactions</h3></CardHeader>
          <CardContent>
            <Table
              columns={[
                { key: 'id', header: 'ID', render: (v) => <button className="text-primary-700 hover:underline" onClick={() => navigate('/transactions')}>{v}</button> },
                { key: 'type', header: 'Type' },
                { key: 'amount', header: 'Montant', render: (v) => formatAmount(v) },
                { key: 'status', header: 'Statut', render: (v) => <Badge variant={TRANSACTION_STATUS_COLORS[v as keyof typeof TRANSACTION_STATUS_COLORS]}>{v}</Badge> },
                { key: 'date', header: 'Date', render: (v) => formatDate(v) },
              ]}
              data={recentTx}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex justify-between">
              <h3 className="text-lg font-semibold">Demandes Wallet en Attente</h3>
              <button className="text-sm text-primary-700" onClick={() => navigate('/wallets')}>Voir tout</button>
            </div>
          </CardHeader>
          <CardContent>
            <Table
              columns={[
                { key: 'id', header: 'ID', render: (v) => <button className="text-primary-700 hover:underline" onClick={() => navigate('/wallets')}>{v}</button> },
                { key: 'userName', header: 'Utilisateur' },
                { key: 'status', header: 'Statut', render: (v) => <Badge variant={WALLET_STATUS_COLORS[v as keyof typeof WALLET_STATUS_COLORS]}>{v}</Badge> },
                { key: 'date', header: 'Date', render: (v) => formatDate(v) },
              ]}
              data={pendingWallets}
            />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <div className="flex justify-between">
            <h3 className="text-lg font-semibold">Alertes Fraude Récentes</h3>
            <button className="text-sm text-primary-700" onClick={() => navigate('/risk/fraud')}>Voir tout</button>
          </div>
        </CardHeader>
        <CardContent>
          <Table
            columns={[
              { key: 'id', header: 'ID' },
              { key: 'walletId', header: 'Wallet', render: (v) => <button className="text-primary-700 hover:underline" onClick={() => navigate(`/wallets/${v}`)}>{v}</button> },
              { key: 'type', header: 'Type' },
              { key: 'severity', header: 'Sévérité', render: (v) => <Badge variant={ALERT_SEVERITY_COLORS[v as keyof typeof ALERT_SEVERITY_COLORS]}>{v}</Badge> },
              { key: 'date', header: 'Date', render: (v) => formatDate(v) },
            ]}
            data={fraudAlerts}
          />
        </CardContent>
      </Card>
    </div>
  );
};
