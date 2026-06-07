import React, { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { cryptoApi } from '@/api/cryptoApi';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { formatDate } from '@/utils/formatters';
import { useToast } from '@/hooks/useToast';
import { ServerKey, ServerKeyPurpose, Certificate, CertificateAuthority } from '@/types';

export const CryptoPage: React.FC = () => {
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState<'keys' | 'certificates' | 'rotation'>('keys');
  const [keys, setKeys] = useState<ServerKey[]>([]);
  const [certs, setCerts] = useState<Certificate[]>([]);
  const [ca, setCa] = useState<CertificateAuthority | null>(null);
  const [detailKey, setDetailKey] = useState<ServerKey | null>(null);
  const [publicPem, setPublicPem] = useState('');
  const [isGenOpen, setIsGenOpen] = useState(false);
  const [revokeKey, setRevokeKey] = useState<ServerKey | null>(null);
  const [deleteKeyId, setDeleteKeyId] = useState<string | null>(null);
  const [revokeReason, setRevokeReason] = useState('');
  const [loading, setLoading] = useState(false);
  const [rotationStep, setRotationStep] = useState(0);
  const [rotationKey, setRotationKey] = useState<ServerKey | null>(null);

  const genForm = useForm<{ purpose: ServerKeyPurpose; walletId: string }>({ defaultValues: { purpose: 'TOKEN_SIGNING' } });
  const caForm = useForm<{ caName: string }>();
  const issueForm = useForm<{ walletId: string; caId: string }>();

  const loadKeys = () => cryptoApi.getAllKeys().then(setKeys);
  const loadCerts = async () => {
    try {
      const activeCa = await cryptoApi.getActiveCA();
      const certs = await cryptoApi.getAllCertificates();
      
      setCa(activeCa);
      setCerts(certs);
      issueForm.setValue('caId', activeCa.caId);
    } catch {
      setCa(null);
      setCerts([]);
      }
  };

  useEffect(() => {
    if (activeTab === 'keys' || activeTab === 'rotation') loadKeys();
    if (activeTab === 'certificates') loadCerts();
  }, [activeTab]);

  const handleGenerate = async (data: { purpose: ServerKeyPurpose; walletId: string }) => {
    setLoading(true);
    try {
      await cryptoApi.generateKey(data.purpose, data.walletId || undefined);
      addToast({ type: 'success', message: 'Clé générée' });
      setIsGenOpen(false);
      loadKeys();
    } catch {
      addToast({ type: 'error', message: 'Erreur' });
    } finally {
      setLoading(false);
    }
  };

  const handleRevoke = async () => {
    if (!revokeKey || !revokeReason.trim()) return;
    setLoading(true);
    try {
      await cryptoApi.revokeKey(revokeKey.serverKeyId, revokeReason);
      addToast({ type: 'success', message: 'Clé révoquée' });
      setRevokeKey(null);
      setRevokeReason('');
      loadKeys();
    } catch {
      addToast({ type: 'error', message: 'Erreur' });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteKeyId) return;
    setLoading(true);
    try {
      await cryptoApi.deleteKey(deleteKeyId);
      addToast({ type: 'success', message: 'Clé supprimée' });
      setDeleteKeyId(null);
      loadKeys();
    } catch {
      addToast({ type: 'error', message: 'Erreur' });
    } finally {
      setLoading(false);
    }
  };

  const showPublicKey = async (keyId: string) => {
    const res = await cryptoApi.getPublicKey(keyId);
    setPublicPem(res.publicKeyPem);
  };

  const handleInitCA = async (data: { caName: string }) => {
    setLoading(true);
    try {
      const result = await cryptoApi.initializeCA(data.caName);
      setCa(result);
      addToast({ type: 'success', message: 'CA initialisée' });
    } catch {
      addToast({ type: 'error', message: 'Erreur' });
    } finally {
      setLoading(false);
    }
  };

  const handleIssueCert = async (data: { walletId: string; caId: string }) => {
    setLoading(true);
    try {
      const cert = await cryptoApi.issueCertificate(data.walletId, data.caId);
      setCerts((prev) => [...prev, cert]);
      addToast({ type: 'success', message: 'Certificat émis' });
    } catch {
      addToast({ type: 'error', message: 'Erreur' });
    } finally {
      setLoading(false);
    }
  };

  const executeRotation = async () => {
    if (!rotationKey) return;
    setLoading(true);
    try {
      await cryptoApi.generateKey(rotationKey.keyPurpose, rotationKey.walletId || undefined);
      await cryptoApi.revokeKey(rotationKey.serverKeyId, 'Rotation planifiée');
      addToast({ type: 'success', message: 'Rotation exécutée' });
      setRotationStep(0);
      setRotationKey(null);
      setActiveTab('keys');
      loadKeys();
    } catch {
      addToast({ type: 'error', message: 'Erreur rotation' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-gray-600">
      <div className="flex justify-between">
        <h1 className="text-2xl font-bold">Cryptographie</h1>
        {activeTab === 'keys' && <Button onClick={() => setIsGenOpen(true)}>Générer une clé</Button>}
      </div>

      <div className="flex border-b gap-4">
        {(['keys', 'certificates', 'rotation'] as const).map((t) => (
          <button key={t} onClick={() => setActiveTab(t)} className={`pb-2 px-2 capitalize ${activeTab === t ? 'border-b-2 border-primary-700 text-primary-700' : ''}`}>
            {t === 'keys' ? 'Clés serveur' : t === 'certificates' ? 'Certificats' : 'Rotation'}
          </button>
        ))}
      </div>

      {activeTab === 'keys' && (
        <Card>
          <CardContent className="pt-6">
            <Table
              columns={[
                { key: 'serverKeyId', header: 'ID' },
                { key: 'keyPurpose', header: 'Purpose' },
                { key: 'keyAlgorithm', header: 'Algo' },
                { key: 'status', header: 'Statut', render: (v) => <Badge variant={v === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>{v}</Badge> },
                { key: 'expiresAt', header: 'Expire', render: (v) => formatDate(v) },
                {
                  key: 'actions',
                  header: 'Actions',
                  render: (_, row: ServerKey) => (
                    <div className="flex flex-wrap gap-1">
                      <Button variant="ghost" size="sm" onClick={() => { setDetailKey(row); showPublicKey(row.serverKeyId); }}>Voir</Button>
                      {row.status === 'ACTIVE' && (
                        <Button variant="danger" size="sm" onClick={() => setRevokeKey(row)}>Révoquer</Button>
                      )}
                      <Button variant="ghost" size="sm" onClick={() => setDeleteKeyId(row.serverKeyId)}>Supprimer</Button>
                    </div>
                  ),
                },
              ]}
              data={keys}
            />
          </CardContent>
        </Card>
      )}

      {activeTab === 'certificates' && (
        <div className="space-y-4">
          <Card>
            <CardHeader><h3 className="font-semibold">Autorité de certification</h3></CardHeader>
            <CardContent>
              {ca ? (
                <p>CA active: <strong>{ca.caName}</strong> — expire {formatDate(ca.expiresAt)}</p>
              ) : (
                <form onSubmit={caForm.handleSubmit(handleInitCA)} className="flex gap-2">
                  <Input label="Nom CA" {...caForm.register('caName', { required: true })} />
                  <Button type="submit" loading={loading} className="self-end">Initialiser CA</Button>
                </form>
              )}
            </CardContent>
          </Card>
          <Card>
            <CardHeader><h3 className="font-semibold">Émettre un certificat</h3></CardHeader>
            <CardContent>
              <form onSubmit={issueForm.handleSubmit(handleIssueCert)} className="flex gap-2">
                <Input label="Wallet ID" {...issueForm.register('walletId', { required: true })} />
                <Input label="CA ID" {...issueForm.register('caId')} />
                <Button type="submit" loading={loading} className="self-end">Émettre</Button>
              </form>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="pt-6">
              <Table
                columns={[
                  { key: 'certificateId', header: 'ID' },
                  { key: 'walletId', header: 'Wallet' },
                  { key: 'status', header: 'Statut' },
                  { key: 'expiresAt', header: 'Expire', render: (v) => formatDate(v) },
                  {
                    key: 'actions',
                    header: '',
                    render: (_, row: Certificate) => (
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" onClick={async () => { await cryptoApi.validateCertificate(row.certificateId); addToast({ type: 'success', message: 'Validé' }); }}>Valider</Button>
                        <Button variant="danger" size="sm" onClick={async () => { const r = prompt('Raison révocation'); if (r) { await cryptoApi.revokeCertificate(row.certificateId, r); addToast({ type: 'success', message: 'Révoqué' }); } }}>Révoquer</Button>
                      </div>
                    ),
                  },
                ]}
                data={certs}
              />
            </CardContent>
          </Card>
        </div>
      )}

      {activeTab === 'rotation' && (
        <Card>
          <CardContent className="pt-6 space-y-4">
            <p className="text-sm text-gray-600">Assistant de rotation en 4 étapes</p>
            {rotationStep === 0 && (
              <>
                <p className="font-medium">Étape 1 — Sélectionner la clé à rotater</p>
                <Select
                  label="Clé"
                  options={[{ value: '', label: 'Choisir...' }, ...keys.filter((k) => k.status === 'ACTIVE').map((k) => ({ value: k.serverKeyId, label: `${k.keyPurpose} (${k.serverKeyId})` }))]}
                  onChange={(e) => setRotationKey(keys.find((k) => k.serverKeyId === e.target.value) || null)}
                />
                <Button disabled={!rotationKey} onClick={() => setRotationStep(1)}>Suivant</Button>
              </>
            )}
            {rotationStep === 1 && (
              <>
                <p className="font-medium">Étape 2 — Configuration nouvelle clé</p>
                <p className="text-sm">Algorithme: RSA — Durée: 365 jours</p>
                <Button onClick={() => setRotationStep(2)}>Suivant</Button>
              </>
            )}
            {rotationStep === 2 && (
              <>
                <p className="font-medium">Étape 3 — Planification</p>
                <p className="text-sm">Exécution immédiate (impact: révocation ancienne clé après génération)</p>
                <Button onClick={() => setRotationStep(3)}>Suivant</Button>
              </>
            )}
            {rotationStep === 3 && (
              <>
                <p className="font-medium">Étape 4 — Confirmation</p>
                <p className="text-sm text-orange-600">La clé {rotationKey?.serverKeyId} sera révoquée et remplacée.</p>
                <Button loading={loading} onClick={executeRotation}>Exécuter la rotation</Button>
              </>
            )}
          </CardContent>
        </Card>
      )}

      <Modal isOpen={!!detailKey} onClose={() => setDetailKey(null)} title="Détail clé" size="lg">
        {detailKey && (
          <div className="space-y-2 text-sm">
            <p><strong>ID:</strong> {detailKey.serverKeyId}</p>
            <p><strong>Purpose:</strong> {detailKey.keyPurpose}</p>
            <p><strong>Statut:</strong> {detailKey.status}</p>
            <p><strong>Créée:</strong> {formatDate(detailKey.createdAt)}</p>
            <p><strong>Expire:</strong> {formatDate(detailKey.expiresAt)}</p>
            <pre className="bg-gray-50 p-2 rounded text-xs overflow-auto max-h-40">{publicPem}</pre>
          </div>
        )}
      </Modal>

      <Modal isOpen={isGenOpen} onClose={() => setIsGenOpen(false)} title="Générer une clé">
        <form onSubmit={genForm.handleSubmit(handleGenerate)} className="space-y-3">
          <Select label="Purpose" options={['TOKEN_SIGNING', 'API_SIGNING', 'JWT_SIGNING', 'CERTIFICATE_SIGNING'].map((p) => ({ value: p, label: p }))} {...genForm.register('purpose')} />
          <Input label="Wallet ID (optionnel)" {...genForm.register('walletId')} />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setIsGenOpen(false)}>Annuler</Button>
            <Button type="submit" loading={loading}>Générer</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={!!revokeKey} onClose={() => setRevokeKey(null)} title="Révoquer la clé">
        <Input label="Raison *" value={revokeReason} onChange={(e) => setRevokeReason(e.target.value)} />
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="ghost" onClick={() => setRevokeKey(null)}>Annuler</Button>
          <Button variant="danger" loading={loading} onClick={handleRevoke}>Révoquer</Button>
        </div>
      </Modal>

      <ConfirmModal isOpen={!!deleteKeyId} onClose={() => setDeleteKeyId(null)} onConfirm={handleDelete} title="Supprimer" message="Supprimer définitivement cette clé ?" loading={loading} />
    </div>
  );
};
