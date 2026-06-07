import { Routes, Route, Navigate } from 'react-router-dom';
import { AdminLayout } from '@/components/layout/AdminLayout';
import { LoginPage } from '@/pages/LoginPage';
import { DashboardPage } from '@/pages/DashboardPage';
import { UsersPage } from '@/pages/UsersPage';
import { UserDetailPage } from '@/pages/UserDetailPage';
import { KYCPage } from '@/pages/KYCPage';
import { WalletsPage } from '@/pages/WalletsPage';
import { WalletDetailPage } from '@/pages/WalletDetailPage';
import { WalletConfigPage } from '@/pages/WalletConfigPage';
import { TransactionsPage } from '@/pages/TransactionsPage';
import { AuditLogsPage } from '@/pages/AuditLogsPage';
import { TokenConfigPage } from '@/pages/TokenConfigPage';
import { CreditsPage } from '@/pages/CreditsPage';
import { CreditDetailPage } from '@/pages/CreditDetailPage';
import { RiskProfilesPage } from '@/pages/RiskProfilesPage';
import { FraudAlertsPage } from '@/pages/FraudAlertsPage';
import { DisputesPage } from '@/pages/DisputesPage';
import { CryptoPage } from '@/pages/CryptoPage';
import { SettingsPage } from '@/pages/SettingsPage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />

      <Route path="/" element={<AdminLayout />}>
        <Route index element={<Navigate to="/dashboard" replace />} />
        <Route path="dashboard" element={<DashboardPage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="users/kyc" element={<KYCPage />} />
        <Route path="users/:userId" element={<UserDetailPage />} />
        <Route path="wallets" element={<WalletsPage />} />
        <Route path="wallets/:walletId" element={<WalletDetailPage />} />
        <Route path="wallet-config" element={<WalletConfigPage />} />
        <Route path="transactions" element={<TransactionsPage />} />
        <Route path="transactions/audit" element={<AuditLogsPage />} />
        <Route path="token-config" element={<TokenConfigPage />} />
        <Route path="token-config/denominations" element={<Navigate to="/token-config" replace />} />
        <Route path="credits" element={<CreditsPage />} />
        <Route path="credits/:creditId" element={<CreditDetailPage />} />
        <Route path="risk" element={<RiskProfilesPage />} />
        <Route path="risk/fraud" element={<FraudAlertsPage />} />
        <Route path="risk/disputes" element={<DisputesPage />} />
        <Route path="fraud-alerts" element={<Navigate to="/risk/fraud" replace />} />
        <Route path="crypto" element={<CryptoPage />} />
        <Route path="crypto/certificates" element={<Navigate to="/crypto" replace />} />
        <Route path="crypto/rotation" element={<Navigate to="/crypto" replace />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      <Route path="*" element={<Navigate to="/dashboard" replace />} />
    </Routes>
  );
};
