import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { riskProfilesApi } from '@/api/riskApi';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Breadcrumbs } from '@/components/layout/Breadcrumbs';
import { formatDate } from '@/utils/formatters';
import { RiskProfile, RiskLevel } from '@/types';

const levelColors: Record<RiskLevel, string> = {
  LOW: 'bg-green-100 text-green-800',
  MEDIUM: 'bg-yellow-100 text-yellow-800',
  HIGH: 'bg-orange-100 text-orange-800',
  CRITICAL: 'bg-red-100 text-red-800',
};

export const RiskProfilesPage: React.FC = () => {
  const navigate = useNavigate();
  const [profiles, setProfiles] = useState<RiskProfile[]>([]);
  const [levelFilter, setLevelFilter] = useState('');

  useEffect(() => {
    riskProfilesApi.getAll(levelFilter ? (levelFilter as RiskLevel) : undefined).then(setProfiles);
  }, [levelFilter]);

  return (
    <div className="space-y-6">
      <Breadcrumbs items={[{ label: 'Risques', path: '/risk' }, { label: 'Profils risque' }]} />
      <h1 className="text-2xl font-bold">Profils de risque</h1>

      <Card>
        <CardHeader>
          <Select
            options={[
              { value: '', label: 'Tous niveaux' },
              { value: 'LOW', label: 'LOW' },
              { value: 'MEDIUM', label: 'MEDIUM' },
              { value: 'HIGH', label: 'HIGH' },
              { value: 'CRITICAL', label: 'CRITICAL' },
            ]}
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="w-48"
          />
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-2 mb-6">
            {(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'] as RiskLevel[]).map((level) => {
              const count = profiles.filter((p) => p.level === level).length;
              return (
                <div key={level} className={`p-4 rounded text-center ${levelColors[level]}`}>
                  <p className="text-2xl font-bold">{count}</p>
                  <p className="text-sm">{level}</p>
                </div>
              );
            })}
          </div>
          <Table
            columns={[
              { key: 'profileId', header: 'ID' },
              { key: 'userId', header: 'User', render: (v) => <Button variant="ghost" size="sm" onClick={() => navigate(`/users/${v}`)}>{v}</Button> },
              { key: 'walletId', header: 'Wallet', render: (v) => <Button variant="ghost" size="sm" onClick={() => navigate(`/wallets/${v}`)}>{v}</Button> },
              { key: 'score', header: 'Score', render: (v) => `${v}/100` },
              { key: 'level', header: 'Niveau', render: (v) => <Badge variant={levelColors[v as RiskLevel]}>{v}</Badge> },
              { key: 'doubleSpendCount', header: 'Double dépense' },
              { key: 'failedTxCount', header: 'Tx échouées' },
              { key: 'lastIncidentAt', header: 'Dernier incident', render: (v) => formatDate(v) },
              { key: 'actions', header: '', render: () => (
                <Button variant="ghost" size="sm" onClick={() => navigate('/risk/fraud')}>Alertes</Button>
              )},
            ]}
            data={profiles}
          />
        </CardContent>
      </Card>
    </div>
  );
};
