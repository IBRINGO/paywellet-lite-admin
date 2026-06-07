import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { useUsers } from '@/hooks/useUsers';
import { userApi } from '@/api/userApi';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Table } from '@/components/ui/Table';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Modal } from '@/components/ui/Modal';
import { ConfirmModal } from '@/components/ui/ConfirmModal';
import { ACCOUNT_STATUS_COLORS, KYC_STATUS_COLORS } from '@/utils/constants';
import { formatPhoneNumber, formatDate } from '@/utils/formatters';
import { useToast } from '@/hooks/useToast';
import { AccountStatus, KYCStatus, User, RegisterRequestDto, UpdateUserRequestDto } from '@/types';

export const UsersPage: React.FC = () => {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [page, setPage] = useState(0);
  const [statusFilter, setStatusFilter] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ type: 'delete' | 'suspend'; id: string } | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const { data, loading, error, refetch } = useUsers(page, 10);

  const createForm = useForm<RegisterRequestDto>({
    defaultValues: {
      platform: 'ANDROID',
      role: 'CUSTOMER',
      deviceName: 'Admin Panel',
      hardwareId: 'admin-hw',
    },
  });

  const editForm = useForm<UpdateUserRequestDto>();

  const filteredData =
    data?.filter((user) => {
      if (statusFilter && user.status !== statusFilter) return false;
      if (roleFilter && user.role !== roleFilter) return false;
      if (searchQuery) {
        const q = searchQuery.toLowerCase();
        return (
          user.firstName.toLowerCase().includes(q) ||
          user.lastName.toLowerCase().includes(q) ||
          user.phoneNumber.includes(q) ||
          user.email.toLowerCase().includes(q)
        );
      }
      return true;
    }) || [];

  const handleCreate = async (formData: RegisterRequestDto) => {
    setActionLoading(true);
    try {
      await userApi.create(formData);
      addToast({ type: 'success', message: 'Utilisateur créé avec succès' });
      setIsCreateOpen(false);
      createForm.reset();
      refetch();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Erreur lors de la création';
      addToast({ type: 'error', message });
    } finally {
      setActionLoading(false);
    }
  };

  const handleEdit = async (formData: UpdateUserRequestDto) => {
    if (!selectedUser) return;
    setActionLoading(true);
    try {
      await userApi.update(selectedUser.userId, formData);
      addToast({ type: 'success', message: 'Utilisateur mis à jour' });
      setIsEditOpen(false);
      refetch();
    } catch (err: unknown) {
      addToast({ type: 'error', message: err instanceof Error ? err.message : 'Erreur' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleStatusChange = async (userId: string, status: AccountStatus) => {
    setActionLoading(true);
    try {
      await userApi.updateStatus(userId, status);
      addToast({ type: 'success', message: `Statut mis à jour: ${status}` });
      refetch();
    } catch {
      addToast({ type: 'error', message: 'Erreur lors du changement de statut' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleLock = async (userId: string) => {
    setActionLoading(true);
    try {
      await userApi.lock(userId, 30);
      addToast({ type: 'success', message: 'Compte verrouillé pour 30 minutes' });
      refetch();
    } catch {
      addToast({ type: 'error', message: 'Erreur lors du verrouillage' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleUnlock = async (userId: string) => {
    setActionLoading(true);
    try {
      await userApi.unlock(userId);
      addToast({ type: 'success', message: 'Compte déverrouillé' });
      refetch();
    } catch {
      addToast({ type: 'error', message: 'Erreur lors du déverrouillage' });
    } finally {
      setActionLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!confirmAction) return;
    setActionLoading(true);
    try {
      await userApi.delete(confirmAction.id);
      addToast({ type: 'success', message: 'Utilisateur supprimé' });
      setConfirmAction(null);
      refetch();
    } catch {
      addToast({ type: 'error', message: 'Erreur lors de la suppression' });
    } finally {
      setActionLoading(false);
    }
  };

  const openEdit = (user: User) => {
    setSelectedUser(user);
    editForm.reset({
      firstName: user.firstName,
      lastName: user.lastName,
      phoneNumber: user.phoneNumber,
      email: user.email,
      nationalIdNumber: user.nationalIdNumber,
    });
    setIsEditOpen(true);
  };

  if (loading && !data) return <div className="p-6">Chargement...</div>;
  if (error) return <div className="p-6 text-red-600">Erreur: {error}</div>;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900">Gestion Utilisateurs</h1>
        <Button onClick={() => setIsCreateOpen(true)}>Créer un utilisateur</Button>
      </div>

      <Card>
        <CardHeader>
          <div className="flex flex-col md:flex-row gap-4">
            <Input
              placeholder="Rechercher..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="md:w-64"
            />
            <Select
              options={[
                { value: '', label: 'Tous les statuts' },
                { value: 'ACTIVE', label: 'Actif' },
                { value: 'SUSPENDED', label: 'Suspendu' },
                { value: 'CLOSED', label: 'Fermé' },
              ]}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="md:w-48"
            />
            <Select
              options={[
                { value: '', label: 'Tous les rôles' },
                { value: 'ADMIN', label: 'Admin' },
                { value: 'CUSTOMER', label: 'Client' },
                { value: 'MERCHANT', label: 'Marchand' },
              ]}
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
              className="md:w-48"
            />
          </div>
        </CardHeader>
        <CardContent>
          <Table
            columns={[
              { key: 'userId', header: 'ID' },
              { key: 'firstName', header: 'Prénom' },
              { key: 'lastName', header: 'Nom' },
              { key: 'phoneNumber', header: 'Téléphone', render: (v) => formatPhoneNumber(v) },
              { key: 'email', header: 'Email' },
              { key: 'role', header: 'Rôle' },
              {
                key: 'status',
                header: 'Statut',
                render: (v) => (
                  <Badge variant={ACCOUNT_STATUS_COLORS[v as AccountStatus]}>{v}</Badge>
                ),
              },
              {
                key: 'kycVerificationStatus',
                header: 'KYC',
                render: (v) => (
                  <Badge variant={KYC_STATUS_COLORS[v as KYCStatus]}>{v}</Badge>
                ),
              },
              { key: 'registrationTimestamp', header: 'Inscription', render: (v) => formatDate(v) },
              {
                key: 'actions',
                header: 'Actions',
                render: (_, row: User) => (
                  <div className="flex flex-wrap gap-1">
                    <Button variant="ghost" size="sm" onClick={() => navigate(`/users/${row.userId}`)}>
                      Voir
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => openEdit(row)}>
                      Modifier
                    </Button>
                    {row.status === 'ACTIVE' ? (
                      <Button variant="ghost" size="sm" onClick={() => handleStatusChange(row.userId, 'SUSPENDED')}>
                        Suspendre
                      </Button>
                    ) : row.status === 'SUSPENDED' ? (
                      <Button variant="ghost" size="sm" onClick={() => handleStatusChange(row.userId, 'ACTIVE')}>
                        Réactiver
                      </Button>
                    ) : null}
                    {row.lockedUntil ? (
                      <Button variant="ghost" size="sm" onClick={() => handleUnlock(row.userId)}>
                        Déverrouiller
                      </Button>
                    ) : (
                      <Button variant="ghost" size="sm" onClick={() => handleLock(row.userId)}>
                        Verrouiller
                      </Button>
                    )}
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => setConfirmAction({ type: 'delete', id: row.userId })}
                    >
                      Supprimer
                    </Button>
                  </div>
                ),
              },
            ]}
            data={filteredData}
          />
          {data && (
            <div className="flex items-center justify-between mt-4">
              <p className="text-sm text-gray-600">
                Page {page + 1} / {data.totalPages} — {data.total} utilisateurs
              </p>
              <div className="flex gap-2">
                <Button variant="secondary" size="sm" onClick={() => setPage(Math.max(0, page - 1))} disabled={page === 0}>
                  Précédent
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setPage(Math.min(data.totalPages - 1, page + 1))}
                  disabled={page >= data.totalPages - 1}
                >
                  Suivant
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <Modal isOpen={isCreateOpen} onClose={() => setIsCreateOpen(false)} title="Créer un utilisateur" size="lg">
        <form onSubmit={createForm.handleSubmit(handleCreate)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input label="Prénom *" {...createForm.register('firstName', { required: 'Requis' })} error={createForm.formState.errors.firstName?.message} />
            <Input label="Nom *" {...createForm.register('lastName', { required: 'Requis' })} />
            <Input label="Téléphone *" {...createForm.register('phoneNumber', { required: 'Requis' })} />
            <Input label="Email" type="email" {...createForm.register('email')} />
            <div className="flex justify-end gap-2 mt-6">
              <Input label="CIN *" {...createForm.register('nationalIdNumber', { required: 'Requis' })} />
              <Input label="PIN *" {...createForm.register('pin', { required: 'Requis' })} />
            </div>
            <Input label="Mot de passe *" type="password" {...createForm.register('password', { required: 'Requis', minLength: { value: 6, message: 'Min 6 caractères' } })} />
            <Select label="Rôle" options={[{ value: 'CUSTOMER', label: 'Client' }, { value: 'MERCHANT', label: 'Marchand' }, { value: 'ADMIN', label: 'Admin' }]} {...createForm.register('role')} />
            <Select label="Plateforme" options={[{ value: 'ANDROID', label: 'Android' }, { value: 'IOS', label: 'iOS' }]} {...createForm.register('platform')} />
            <Input label="Nom appareil *" {...createForm.register('deviceName', { required: 'Requis' })} />
            <Input label="Hardware ID *" {...createForm.register('hardwareId', { required: 'Requis' })} />
          </div>
          <div className="flex justify-end gap-2 mt-6">
            <Button type="button" variant="ghost" onClick={() => setIsCreateOpen(false)}>Annuler</Button>
            <Button type="submit" loading={actionLoading}>Créer</Button>
          </div>
        </form>
      </Modal>

      <Modal isOpen={isEditOpen} onClose={() => setIsEditOpen(false)} title="Modifier l'utilisateur" size="md">
        <form onSubmit={editForm.handleSubmit(handleEdit)} className="space-y-4">
          <Input label="Prénom" {...editForm.register('firstName')} />
          <Input label="Nom" {...editForm.register('lastName')} />
          <Input label="Téléphone" {...editForm.register('phoneNumber')} />
          <Input label="Email" type="email" {...editForm.register('email')} />
          <Input label="CIN" {...editForm.register('nationalIdNumber')} />
          <div className="flex justify-end gap-2 mt-6">
            <Button type="button" variant="ghost" onClick={() => setIsEditOpen(false)}>Annuler</Button>
            <Button type="submit" loading={actionLoading}>Enregistrer</Button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleDelete}
        title="Supprimer l'utilisateur"
        message="Êtes-vous sûr de vouloir supprimer cet utilisateur ? Cette action est irréversible."
        loading={actionLoading}
      />
    </div>
  );
};
