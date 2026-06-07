import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { useToast } from '@/hooks/useToast';
import { authStore } from '@/store/authStore';

export const SettingsPage: React.FC = () => {
  const { addToast } = useToast();
  const [theme, setTheme] = useState('light');
  const [language, setLanguage] = useState('fr');
  const [fraudAlerts, setFraudAlerts] = useState(true);
  const [dailyReports, setDailyReports] = useState(false);
  const [sessions, setSessions] = useState([
    { id: 's1', device: 'Chrome Windows', lastActive: '2024-06-03T08:00:00', current: true },
    { id: 's2', device: 'Safari iOS', lastActive: '2024-06-01T12:00:00', current: false },
  ]);

  const profileForm = useForm({
    defaultValues: { firstName: 'Admin', lastName: 'PayWallet', email: 'admin@paywallet.ma', password: '' },
  });

  const saveProfile = async () => {
    await new Promise((r) => setTimeout(r, 400));
    addToast({ type: 'success', message: 'Profil mis à jour' });
  };

  const savePreferences = () => {
    addToast({ type: 'success', message: 'Préférences enregistrées' });
  };

  const revokeSession = (id: string) => {
    setSessions((prev) => prev.filter((s) => s.id !== id));
    addToast({ type: 'info', message: 'Session révoquée' });
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Paramètres</h1>

      <Card>
        <CardHeader><h3 className="font-semibold">Profil administrateur</h3></CardHeader>
        <CardContent>
          <form onSubmit={profileForm.handleSubmit(saveProfile)} className="space-y-4 max-w-md">
            <Input label="Prénom" {...profileForm.register('firstName')} />
            <Input label="Nom" {...profileForm.register('lastName')} />
            <Input label="Email" type="email" {...profileForm.register('email')} />
            <Input label="Nouveau mot de passe" type="password" {...profileForm.register('password')} />
            <Button type="submit">Enregistrer le profil</Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><h3 className="font-semibold">Préférences</h3></CardHeader>
        <CardContent className="space-y-4 max-w-md">
          <Select label="Thème" options={[{ value: 'light', label: 'Clair' }, { value: 'dark', label: 'Sombre' }]} value={theme} onChange={(e) => setTheme(e.target.value)} />
          <Select label="Langue" options={[{ value: 'fr', label: 'Français' }, { value: 'en', label: 'English' }, { value: 'ar', label: 'العربية' }]} value={language} onChange={(e) => setLanguage(e.target.value)} />
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={fraudAlerts} onChange={(e) => setFraudAlerts(e.target.checked)} />
            Notifications alertes fraude
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={dailyReports} onChange={(e) => setDailyReports(e.target.checked)} />
            Rapports quotidiens
          </label>
          <Button onClick={savePreferences}>Sauvegarder les préférences</Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader><h3 className="font-semibold">Sessions actives</h3></CardHeader>
        <CardContent className="space-y-3">
          {sessions.map((s) => (
            <div key={s.id} className="flex items-center justify-between border-b pb-2">
              <div>
                <p className="font-medium">{s.device} {s.current && <span className="text-xs text-green-600">(actuelle)</span>}</p>
                <p className="text-sm text-gray-500">Dernière activité: {s.lastActive}</p>
              </div>
              {!s.current && (
                <Button variant="danger" size="sm" onClick={() => revokeSession(s.id)}>Révoquer</Button>
              )}
            </div>
          ))}
          <Button variant="secondary" onClick={() => { authStore.getState().logout(); addToast({ type: 'info', message: 'Déconnexion de toutes les sessions' }); }}>
            Déconnexion globale
          </Button>
        </CardContent>
      </Card>
    </div>
  );
};
