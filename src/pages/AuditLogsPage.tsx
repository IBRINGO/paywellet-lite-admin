import React, { useState } from 'react';
import { auditApi } from '@/api/auditApi';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { Badge } from '@/components/ui/Badge';
import { formatDate } from '@/utils/formatters';
import { useToast } from '@/hooks/useToast';
import { AuditLog, AuditEventType, AuditIntegrityResponse } from '@/types';

type TabType = 'all' | 'fraud' | 'auth-failures';

export const AuditLogsPage: React.FC = () => {
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState<TabType>('all');
  const [eventType, setEventType] = useState('');
  const [actorId, setActorId] = useState('');
  const [targetId, setTargetId] = useState('');
  const [limit, setLimit] = useState(200);
  const [data, setData] = useState<AuditLog[]>([]);
  const [loading, setLoading] = useState(true);
  const [detail, setDetail] = useState<AuditLog | null>(null);
  const [integrity, setIntegrity] = useState<AuditIntegrityResponse | null>(null);
  const [checkingIntegrity, setCheckingIntegrity] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      let logs: AuditLog[] = [];
      
      if (activeTab === 'fraud') {
        logs = await auditApi.getFraudLogs(limit);
      } else if (activeTab === 'auth-failures') {
        logs = await auditApi.getAuthFailureLogs(limit);
      } else {
        logs = await auditApi.getAll({
          eventType: eventType ? (eventType as AuditEventType) : undefined,
          actorId: actorId || undefined,
          targetId: targetId || undefined,
          limit,
        });
      }
      
      setData(logs);
    } catch (error) {
      addToast({ type: 'error', message: 'Erreur chargement audit logs' });
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => { load(); }, [activeTab, eventType, actorId, targetId, limit]);

  const handleCheckIntegrity = async () => {
    setCheckingIntegrity(true);
    try {
      const result = await auditApi.verifyIntegrity();
      setIntegrity(result);
      addToast({ 
        type: result.integrityValid ? 'success' : 'error', 
        message: result.message 
      });
    } catch (error) {
      addToast({ type: 'error', message: 'Erreur vérification intégrité' });
    } finally {
      setCheckingIntegrity(false);
    }
  };

  const exportCsv = () => {
    if (!data.length) return;
    const headers = ['ID', 'Event', 'Actor', 'Actor Type', 'Target', 'Target Type', 'Action', 'Date'];
    const rows = data.map((a) => [
      a.auditId,
      a.eventType,
      a.actorId,
      a.actorType,
      a.targetId,
      a.targetType,
      a.action,
      a.timestamp,
    ]);
    
    const csvContent = [
      headers.join(','),
      ...rows.map((row) => row.join(',')),
    ].join('\n');
    
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `audit-logs-${new Date().toISOString()}.csv`;
    link.click();
  };

  let detailsPretty = '';
  if (detail?.detailsJson) {
    try {
      detailsPretty = JSON.stringify(JSON.parse(detail.detailsJson), null, 2);
    } catch {
      detailsPretty = detail.detailsJson;
    }
  }

  const eventTypes: AuditEventType[] = [
    'WALLET_CREATED', 'WALLET_APPROVED', 'WALLET_REJECTED', 'WALLET_LOCKED', 'WALLET_UNLOCKED',
    'TRANSACTION_COMPLETED', 'TRANSACTION_FAILED',
    'FRAUD_ALERT_TRIGGERED', 'DOUBLE_SPEND_DETECTED',
    'AUTH_SUCCESS', 'AUTH_FAILURE',
    'TOKEN_CREATED', 'TOKEN_ALLOCATED', 'TOKEN_REDEEMED',
    'KEY_ROTATION', 'KEY_COMPROMISED',
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-900">Audit Logs</h1>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={handleCheckIntegrity} loading={checkingIntegrity}>
            Vérifier Intégrité
          </Button>
          <Button variant="secondary" onClick={exportCsv}>Export CSV</Button>
        </div>
      </div>

      {integrity && (
        <Card>
          <CardContent className="pt-6">
            <div className={`flex items-center gap-2 ${integrity.integrityValid ? 'text-green-600' : 'text-red-600'}`}>
              <span className="font-semibold">
                {integrity.integrityValid ? '✓ Intégrité valide' : '✗ Intégrité corrompue'}
              </span>
              <span className="text-sm text-gray-600">
                (vérifié à {formatDate(integrity.checkedAt)})
              </span>
            </div>
            <p className="text-sm text-gray-600 mt-1">{integrity.message}</p>
          </CardContent>
        </Card>
      )}

      <div className="flex border-b gap-4">
        <button
          onClick={() => setActiveTab('all')}
          className={`pb-2 ${activeTab === 'all' ? 'border-b-2 border-primary-700 text-primary-700' : 'text-gray-600'}`}
        >
          Tous
        </button>
        <button
          onClick={() => setActiveTab('fraud')}
          className={`pb-2 ${activeTab === 'fraud' ? 'border-b-2 border-primary-700 text-primary-700' : 'text-gray-600'}`}
        >
          Fraude
        </button>
        <button
          onClick={() => setActiveTab('auth-failures')}
          className={`pb-2 ${activeTab === 'auth-failures' ? 'border-b-2 border-primary-700 text-primary-700' : 'text-gray-600'}`}
        >
          Échecs Auth
        </button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex gap-4 flex-wrap items-center">
            {activeTab === 'all' && (
              <>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Type événement</label>
                  <select
                    value={eventType}
                    onChange={(e) => setEventType(e.target.value)}
                    className="w-56 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white text-gray-600"
                  >
                    <option value="">Tous</option>
                    {eventTypes.map((type) => (
                      <option key={type} value={type}>{type}</option>
                    ))}
                  </select>
                </div>
                <Input placeholder="Actor ID" value={actorId} onChange={(e) => setActorId(e.target.value)} className="w-40" />
                <Input placeholder="Target ID" value={targetId} onChange={(e) => setTargetId(e.target.value)} className="w-40" />
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Limite</label>
                  <select
                    value={limit.toString()}
                    onChange={(e) => setLimit(Number(e.target.value))}
                    className="w-24 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 bg-white text-gray-600"
                  >
                    <option value="50">50</option>
                    <option value="100">100</option>
                    <option value="200">200</option>
                    <option value="500">500</option>
                  </select>
                </div>
              </>
            )}
          </div>
        </CardHeader>
        <CardContent>
          {loading ? (
            <p className="text-gray-600">Chargement...</p>
          ) : (
            <>
              <Table
                columns={[
                  { key: 'auditId', header: 'ID' },
                  { key: 'eventType', header: 'Événement' },
                  { key: 'actorId', header: 'Acteur' },
                  { key: 'actorType', header: 'Type Acteur' },
                  { key: 'targetId', header: 'Cible' },
                  { key: 'targetType', header: 'Type Cible' },
                  { key: 'action', header: 'Action' },
                  { key: 'timestamp', header: 'Date', render: (v) => formatDate(v) },
                  { key: 'actions', header: '', render: (_, row: AuditLog) => (
                    <Button variant="ghost" size="sm" onClick={() => setDetail(row)}>Détail</Button>
                  )},
                ]}
                data={data}
              />
              <p className="text-sm text-gray-600 mt-4">{data.length} entrées affichées</p>
            </>
          )}
        </CardContent>
      </Card>

      <Modal isOpen={!!detail} onClose={() => setDetail(null)} title="Détail audit" size="lg">
        {detail && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-700">ID</p>
                <p className="text-sm text-gray-600">{detail.auditId}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Type événement</p>
                <Badge variant="bg-blue-100 text-blue-800">{detail.eventType}</Badge>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Acteur</p>
                <p className="text-sm text-gray-600">{detail.actorId} ({detail.actorType})</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Cible</p>
                <p className="text-sm text-gray-600">{detail.targetId} ({detail.targetType})</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Action</p>
                <p className="text-sm text-gray-600">{detail.action}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Date</p>
                <p className="text-sm text-gray-600">{formatDate(detail.timestamp)}</p>
              </div>
            </div>
            <div>
              <p className="text-sm font-medium text-gray-700 mb-2">Détails JSON</p>
              <pre className="bg-gray-50 p-4 rounded text-xs overflow-auto max-h-96">{detailsPretty}</pre>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm font-medium text-gray-700">Hash intégrité</p>
                <p className="text-xs text-gray-600 font-mono">{detail.integrityHash}</p>
              </div>
              <div>
                <p className="text-sm font-medium text-gray-700">Hash précédent</p>
                <p className="text-xs text-gray-600 font-mono">{detail.previousAuditHash || 'N/A'}</p>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
