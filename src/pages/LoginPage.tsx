import React, { useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { Wallet } from 'lucide-react';

export const LoginPage: React.FC = () => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [password, setPassword] = useState('');
  const { login, loading, error } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await login(phoneNumber, password);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <Card className="w-full max-w-md">
        <CardHeader>
          <div className="flex flex-col items-center">
            <Wallet className="w-12 h-12 text-primary-700 mb-2" />
            <h1 className="text-2xl font-bold text-gray-900">PayWallet Admin</h1>
            <p className="text-gray-600">Connectez-vous à votre compte</p>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Numéro de téléphone"
              type="tel"
              placeholder="+212 6 12 34 56 78"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              required
            />
            <Input
              label="Mot de passe"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            {error && (
              <p className="text-sm text-red-600 bg-red-50 p-2 rounded">Identifiants invalides ou erreur serveur : {error}</p>
            )}
            <Button
              type="submit"
              className="w-full"
              loading={loading}
              disabled={loading || !phoneNumber || !password}
            >
              {loading ? 'Connexion...' : 'Se connecter'}
            </Button>
          </form>
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-600">
              Pour la démo, utilisez n'importe quel numéro et mot de passe
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
