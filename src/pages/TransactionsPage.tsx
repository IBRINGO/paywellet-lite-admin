import React, { useState, useMemo } from 'react';
import { useTransactions } from '@/hooks/useTransactions';
import { transactionApi } from '@/api/transactionApi';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { TRANSACTION_STATUS_COLORS, ITEMS_PER_PAGE_OPTIONS } from '@/utils/constants';
import { formatAmount, formatDate } from '@/utils/formatters';
import { downloadCsv } from '@/utils/export';
import { TransactionType, TransactionStatus, Transaction, LedgerEntry } from '@/types';

export const TransactionsPage: React.FC = () => {
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(10);
  const [statusFilter, setStatusFilter] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [offlineFilter, setOfflineFilter] = useState('');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');
  const [searchId, setSearchId] = useState('');
  const [detailTx, setDetailTx] = useState<Transaction | null>(null);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);

  const filters = useMemo(
    () => ({
      status: statusFilter ? (statusFilter as TransactionStatus) : undefined,
      type: typeFilter ? (typeFilter as TransactionType) : undefined,
      isOffline: offlineFilter === 'true' ? true : offlineFilter === 'false' ? false : undefined,
    }),
    [statusFilter, typeFilter, offlineFilter]
  );

  const { data, loading, error, refetch } = useTransactions(page, pageSize, filters);

  const displayData = useMemo(() => {
    let rows = data || [];
    if (searchId) rows = rows.filter((t) => t.transactionId.includes(searchId));
    if (minAmount) rows = rows.filter((t) => parseFloat(t.requestedAmount) >= parseFloat(minAmount));
    if (maxAmount) rows = rows.filter((t) => parseFloat(t.requestedAmount) <= parseFloat(maxAmount));
    return rows;
  }, [data, searchId, minAmount, maxAmount]);

  const openDetail = async (tx: Transaction) => {
    setDetailTx(tx);
    const entries = await transactionApi.getLedgerEntries(tx.transactionId);
    setLedger(entries);
  };

  const exportCsv = () => {
    const rows = displayData.map((t) => [
      t.transactionId,
      t.type,
      t.status,
      t.requestedAmount,
      t.transferredAmount,
      t.isOffline ? 'offline' : 'online',
      t.initiatedAt,
    ]);
    downloadCsv(
      'transactions.csv',
      ['ID', 'Type', 'Statut', 'Montant demandé', 'Montant transféré', 'Mode', 'Date'],
      rows
    );
  };

  if (loading && !data) return <div className="p-6">Chargement...</div>;
  if (error) return <div className="p-6 text-red-600">Erreur: {error}</div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Transactions</h1>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={exportCsv}>Export CSV</Button>
          <Button variant="ghost" onClick={() => refetch()}>Rafraîchir</Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row gap-4 flex-wrap">
            <Input placeholder="ID transaction..." value={searchId} onChange={(e) => setSearchId(e.target.value)} className="md:w-48" />
            <Select options={[{ value: '', label: 'Tous statuts' }, { value: 'COMPLETED', label: 'Complétée' }, { value: 'PENDING', label: 'En attente' }, { value: 'FAILED', label: 'Échouée' }]} value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(0); }} className="md:w-40" />
            <Select options={[{ value: '', label: 'Tous types' }, { value: 'P2P_TRANSFER', label: 'P2P' }, { value: 'MERCHANT_PAYMENT', label: 'Marchand' }]} value={typeFilter} onChange={(e) => { setTypeFilter(e.target.value); setPage(0); }} className="md:w-40" />
            <Select options={[{ value: '', label: 'Mode' }, { value: 'true', label: 'Hors ligne' }, { value: 'false', label: 'En ligne' }]} value={offlineFilter} onChange={(e) => { setOfflineFilter(e.target.value); setPage(0); }} className="md:w-36" />
            <Input placeholder="Montant min" type="number" value={minAmount} onChange={(e) => setMinAmount(e.target.value)} className="md:w-28" />
            <Input placeholder="Montant max" type="number" value={maxAmount} onChange={(e) => setMaxAmount(e.target.value)} className="md:w-28" />
            <Select
              options={ITEMS_PER_PAGE_OPTIONS.map((n) => ({ value: String(n), label: `${n} / page` }))}
              value={String(pageSize)}
              onChange={(e) => { setPageSize(Number(e.target.value)); setPage(0); }}
              className="md:w-32"
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table
            columns={[
              { key: 'transactionId', header: 'ID' },
              { key: 'type', header: 'Type' },
              { key: 'requestedAmount', header: 'Montant', render: (v) => formatAmount(v) },
              { key: 'status', header: 'Statut', render: (v) => <Badge variant={TRANSACTION_STATUS_COLORS[v as TransactionStatus]}>{v}</Badge> },
              { key: 'isOffline', header: 'Mode', render: (v) => (v ? 'Hors ligne' : 'En ligne') },
              { key: 'initiatedAt', header: 'Date', render: (v) => formatDate(v) },
              { key: 'actions', header: '', render: (_, row: Transaction) => (
                <Button variant="ghost" size="sm" onClick={() => openDetail(row)}>Voir détails</Button>
              )},
            ]}
            data={displayData}
          />
          {data && (
            <div className="flex justify-between mt-4">
              <p className="text-sm text-gray-600">Page {page + 1} / {data.totalPages} — {data.total} transactions</p>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" disabled={page === 0} onClick={() => setPage(page - 1)}>Précédent</Button>
                <Button variant="secondary" size="sm" disabled={page >= data.totalPages - 1} onClick={() => setPage(page + 1)}>Suivant</Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Modal isOpen={!!detailTx} onClose={() => setDetailTx(null)} title="Détail transaction" size="lg">
        {detailTx && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-2 text-sm text-primary-700">
              <div><span className="text-gray-500">ID</span><p >{detailTx.transactionId.slice(0, 8)+'...'}</p></div>
              <div><span className="text-gray-500">Type</span><p>{detailTx.type}</p></div>
              <div><span className="text-gray-500">Statut</span><p>{detailTx.status}</p></div>
              <div><span className="text-gray-500">Hash</span><p className="truncate">{detailTx.transactionHash}</p></div>
              <div><span className="text-gray-500">Expéditeur</span><p>{detailTx.senderWalletId.slice(0, 8)+'...'}</p></div>
              <div><span className="text-gray-500">Destinataire</span><p>{detailTx.receiverWalletId.slice(0, 8)+'...'}</p></div>
              <div><span className="text-gray-500">Demandé</span><p>{formatAmount(detailTx.requestedAmount)}</p></div>
              <div><span className="text-gray-500">Transféré</span><p>{formatAmount(detailTx.transferredAmount)}</p></div>
            </div>
            <h4 className="font-medium">Écritures ledger</h4>
            <Table
              columns={[
                { key: 'entryType', header: 'Type' },
                { key: 'walletId', header: 'Wallet' },
                { key: 'amount', header: 'Montant', render: (v) => formatAmount(v) },
                { key: 'sequenceNumber', header: 'Seq' },
              ]}
              data={ledger}
            />
          </div>
        )}
      </Modal>
    </div>
  );
};
