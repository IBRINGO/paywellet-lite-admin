import { AccountStatus, KYCStatus, WalletStatus, TransactionStatus, AlertSeverity, AlertStatus, WalletType } from '@/types';

export const ACCOUNT_STATUS_COLORS: Record<AccountStatus, string> = {
  ACTIVE: 'bg-green-100 text-green-800',
  SUSPENDED: 'bg-yellow-100 text-yellow-800',
  CLOSED: 'bg-red-100 text-red-800',
};

export const KYC_STATUS_COLORS: Record<KYCStatus, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  VERIFIED: 'bg-green-100 text-green-800',
  REJECTED: 'bg-red-100 text-red-800',
};

export const WALLET_STATUS_COLORS: Record<WalletStatus, string> = {
  PENDING_APPROVAL: 'bg-yellow-100 text-yellow-800',
  APPROVED: 'bg-blue-100 text-blue-800',
  REJECTED: 'bg-red-100 text-red-800',
  ACTIVE: 'bg-green-100 text-green-800',
  LOCKED: 'bg-orange-100 text-orange-800',
  CLOSED: 'bg-red-100 text-red-800',
  FROZEN: 'bg-purple-100 text-purple-800',
};

export const TRANSACTION_STATUS_COLORS: Record<TransactionStatus, string> = {
  PENDING: 'bg-yellow-100 text-yellow-800',
  OFFLINE_PENDING: 'bg-orange-100 text-orange-800',
  COMPLETED: 'bg-green-100 text-green-800',
  FAILED: 'bg-red-100 text-red-800',
  EXPIRED: 'bg-gray-100 text-gray-800',
  DISPUTED: 'bg-purple-100 text-purple-800',
  REVERSED: 'bg-blue-100 text-blue-800',
};

export const ALERT_SEVERITY_COLORS: Record<AlertSeverity, string> = {
  LOW: 'bg-blue-100 text-blue-800',
  MEDIUM: 'bg-yellow-100 text-yellow-800',
  HIGH: 'bg-orange-100 text-orange-800',
  CRITICAL: 'bg-red-100 text-red-800',
};

export const ALERT_STATUS_COLORS: Record<AlertStatus, string> = {
  OPEN: 'bg-red-100 text-red-800',
  INVESTIGATING: 'bg-yellow-100 text-yellow-800',
  RESOLVED: 'bg-green-100 text-green-800',
  FALSE_POSITIVE: 'bg-gray-100 text-gray-800',
  ESCALATED: 'bg-purple-100 text-purple-800',
};

export const WALLET_TYPE_COLORS: Record<WalletType, string> = {
  GOLD: 'bg-yellow-100 text-yellow-800',
  SILVER: 'bg-gray-100 text-gray-800',
  BASIC: 'bg-blue-100 text-blue-800',
};

export const WALLET_TYPE_LABELS: Record<WalletType, string> = {
  GOLD: 'Gold',
  SILVER: 'Silver',
  BASIC: 'Basic',
};

export const SIDEBAR_MENU_ITEMS = [
  {
    title: 'Dashboard',
    path: '/dashboard',
    icon: 'LayoutDashboard',
  },
  {
    title: 'Utilisateurs',
    path: '/users',
    icon: 'Users',
  },
  {
    title: 'Wallets',
    path: '/wallets',
    icon: 'Wallet',
  },
  {
    title: 'Transactions',
    path: '/transactions',
    icon: 'ArrowLeftRight',
  },
  {
    title: 'Audit Logs',
    path: '/transactions/audit',
    icon: 'ShieldAlert',
  },
  {
    title: 'Configuration Tokens',
    path: '/token-config',
    icon: 'Coins',
  },
  {
    title: 'Configuration Wallets',
    path: '/wallet-config',
    icon: 'Settings',
  },
  {
    title: 'Crédits',
    path: '/credits',
    icon: 'CreditCard',
  },
  {
    title: 'Risques & Litiges',
    path: '/risk',
    icon: 'ShieldAlert',
  },
  {
    title: 'Paramètres',
    path: '/settings',
    icon: 'Settings',
  },
  {
    title: 'Cryptographie',
    path: '/crypto',
    icon: 'Key',
  },
];

export const ITEMS_PER_PAGE_OPTIONS = [10, 25, 50, 100];
