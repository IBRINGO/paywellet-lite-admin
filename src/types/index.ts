// Enums
export type RoleType = 'ADMIN' | 'CUSTOMER' | 'MERCHANT';
export type AccountStatus = 'ACTIVE' | 'SUSPENDED' | 'CLOSED';
export type KYCStatus = 'PENDING' | 'VERIFIED' | 'REJECTED';
export type WalletType = 'GOLD' | 'SILVER' | 'BASIC';
export type WalletStatus = 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'ACTIVE' | 'LOCKED' | 'CLOSED' | 'FROZEN';
export type WalletConfigStatus = 'ACTIVE' | 'DEPRECATED';
export type CurrencyCode = 'MAD' | 'USD' | 'EUR' | 'XOF';
export type TransactionType = 'P2P_TRANSFER' | 'MERCHANT_PAYMENT' | 'TOKEN_ALLOCATION' | 'TOKEN_REDEMPTION' | 'ALLOCATED_CREDIT' | 'CREDIT_REPAYMENT' | 'FEE_CHARGE' | 'REFUND';
export type TransactionStatus = 'PENDING' | 'OFFLINE_PENDING' | 'COMPLETED' | 'FAILED' | 'EXPIRED' | 'DISPUTED' | 'REVERSED';
export type EntryType = 'DEBIT' | 'CREDIT' | 'HOLD' | 'RELEASE';
export type LedgerType = 'MASTER' | 'WALLET_SPECIFIC' | 'CREDIT';
export type OverpaymentStatus = 'PENDING_REFUND' | 'REFUNDED' | 'FORFEITED';
export type CAStatus = 'ACTIVE' | 'REVOKED';
export type CertificateStatus = 'VALID' | 'EXPIRED' | 'REVOKED' | 'PENDING';
export type ServerKeyPurpose = 'TOKEN_SIGNING' | 'API_SIGNING' | 'JWT_SIGNING' | 'CERTIFICATE_SIGNING';
export type ServerKeyStatus = 'ACTIVE' | 'EXPIRED' | 'REVOKED' | 'PENDING_ROTATION';
export type TokenAllocationConfigStatus = 'ACTIVE' | 'DEPRECATED';
export type AuditEventType = 'TOKEN_CREATED' | 'TOKEN_ALLOCATED' | 'TOKEN_TRANSFERRED' | 'TOKEN_REDEEMED' | 'TOKEN_EXPIRED' | 'TOKEN_REVOKED' | 'SYNC_INITIATED' | 'SYNC_COMPLETED' | 'SYNC_FAILED' | 'SYNC_PARTIAL' | 'TRANSACTION_CREATED' | 'TRANSACTION_COMPLETED' | 'TRANSACTION_FAILED' | 'OVERPAYMENT_DETECTED' | 'OVERPAYMENT_REFUNDED' | 'OVERPAYMENT_FORFEITED' | 'DOUBLE_SPEND_DETECTED' | 'FRAUD_ALERT_TRIGGERED' | 'AUTH_SUCCESS' | 'AUTH_FAILURE' | 'ACCOUNT_LOCKED' | 'ACCOUNT_UNLOCKED' | 'WALLET_CREATED' | 'WALLET_APPROVED' | 'WALLET_REJECTED' | 'WALLET_CONFIGURED' | 'WALLET_ACTIVATED' | 'WALLET_LOCKED' | 'WALLET_UNLOCKED' | 'WALLET_FROZEN' | 'WALLET_CLOSED' | 'WALLET_FUNDED' | 'WALLET_CREDITED' | 'WALLET_DEBITED' | 'BALANCE_UPDATED' | 'CREDIT_LINE_CREATED' | 'CREDIT_REPAYMENT_MADE' | 'CREDIT_REPAYMENT_OVERDUE' | 'CREDIT_DEBT_RECORDED' | 'KEY_ROTATION' | 'KEY_COMPROMISED' | 'DEVICE_BOUND' | 'DEVICE_REVOKED' | 'CONFIG_UPDATED' | 'MANUAL_INTERVENTION';
export type AlertType = 'DOUBLE_SPEND_ATTEMPT' | 'VELOCITY_EXCEEDED' | 'UNUSUAL_PATTERN' | 'DEVICE_MISMATCH' | 'GEO_ANOMALY' | 'EXPIRED_TOKEN_REDEMPTION';
export type AlertStatus = 'OPEN' | 'INVESTIGATING' | 'RESOLVED' | 'FALSE_POSITIVE' | 'ESCALATED';
export type AlertSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
export type Platform = 'ANDROID' | 'IOS';

// Entities
export interface User {
  userId: string;
  firstName: string;
  lastName: string;
  phoneNumber: string;
  email: string;
  nationalIdNumber: string;
  passwordHash: string;
  pinHash: string;
  role: RoleType;
  status: AccountStatus;
  registrationTimestamp: string;
  lastLogin: string;
  failedLoginAttempts: number;
  lockedUntil: string;
  kycVerificationStatus: KYCStatus;
}

export interface KYCProfile {
  kycId: string;
  userId: string;
  status: KYCStatus;
  documentType: string;
  cardNumber: string;
  selfiePicture: string;
  cinRecto: string;
  cinVerso: string;
  expiryDate: string;
}

export interface Wallet {
  walletId: string;
  userId: string;
  walletConfigId: string;
  tokenAllocationConfigId: string;
  onlineBalance: string;
  offlineBalance: string;
  pendingBalance: string;
  currency: CurrencyCode;
  status: WalletStatus;
  createdAt: string;
  lastSyncTimestamp: string;
  publicKey: string;
  certificateId: string;
  currentKeypairId: string;
  rejectionReason: string;
}

export interface WalletConfig {
  configId: string;
  walletType: WalletType;
  dailySpendingLimit: string;
  monthlySpendingLimit: string;
  maxSingleTransaction: string;
  maxOfflineBalance: string;
  keyRotationPeriodDays: number;
  requiresBiometricForOffline: boolean;
  pinMaxAttempts: number;
  offlineTransactionTimeoutMinutes: number;
  allowTokenTransfer: boolean;
  allowMerchantPayment: boolean;
  status: WalletConfigStatus;
  createdAt: string;
  updatedAt: string;
}

export interface TokenAllocationConfig {
  configId: string;
  configName: string;
  walletType: WalletType;
  denominations: TokenDenomination[];
  densityThreshold: string;
  slidingWindowSize: number;
  maxTokenCount: number;
  minSingleTokenValue: string;
  maxSingleTokenValue: string;
  maxTransfersPerToken: number;
  tokenLifetimeHours: number;
  allowOverpayment: boolean;
  maxOverpaymentThreshold: string;
  status: TokenAllocationConfigStatus;
  createdAt: string;
  createdBy: string;
}

export interface TokenDenomination {
  denominationId: string;
  value: string;
  currencyCode: string;
  isActive: boolean;
  priorityOrder: number;
  minAllocationAmount: string;
  maxAllocationAmount: string;
  densityWeight: string;
  createdAt: string;
  updatedAt: string;
}

export interface Transaction {
  transactionId: string;
  senderWalletId: string;
  receiverWalletId: string;
  requestedAmount: string;
  transferredAmount: string;
  overpaymentAmount: string;
  overpaymentStatus: OverpaymentStatus;
  type: TransactionType;
  status: TransactionStatus;
  initiatedAt: string;
  completedAt: string;
  isOffline: boolean;
  offlineSignature: string;
  syncBatchId: string;
  transactionHash: string;
}

export interface LedgerEntry {
  entryId: string;
  ledgerId: string;
  transactionId: string;
  walletId: string;
  amount: string;
  entryType: EntryType;
  recordedAt: string;
  entryHash: string;
  sequenceNumber: number;
  previousEntryHash: string;
}

export interface AuditLog {
  auditId: string;
  eventType: AuditEventType;
  actorId: string;
  actorType: string;
  targetId: string;
  targetType: string;
  action: string;
  detailsJson: string;
  timestamp: string;
  integrityHash: string;
  previousAuditHash: string;
}

export interface FraudAlert {
  alertId: string;
  walletId: string;
  transactionId: string;
  alertType: AlertType;
  severity: AlertSeverity;
  description: string;
  detectedAt: string;
  detectedBy: string;
  status: AlertStatus;
  resolution: string;
  resolvedAt: string;
}

export interface ServerKey {
  serverKeyId: string;
  keyPurpose: ServerKeyPurpose;
  publicKeyPem: string;
  privateKeyEncrypted: string;
  keyAlgorithm: string;
  createdAt: string;
  expiresAt: string;
  rotatedAt: string;
  status: ServerKeyStatus;
  kmsReference: string;
  walletId: string;
}

export interface CertificateAuthority {
  caId: string;
  caName: string;
  publicKeyPem: string;
  caCertificatePem: string;
  createdAt: string;
  expiresAt: string;
  keyAlgorithm: string;
  status: CAStatus;
}

export interface Certificate {
  certificateId: string;
  walletId: string;
  certificatePem: string;
  thumbprint: string;
  issuerCaId: string;
  issuedAt: string;
  expiresAt: string;
  revokedAt: string;
  status: CertificateStatus;
  revocationReason: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  tokenType: string;
  expiresIn: number;
  userId: string;
  deviceId: string;
  role: RoleType;
}

// Request DTOs
export interface RegisterRequestDto {
  phoneNumber: string;
  email?: string;
  role?: RoleType;
  firstName: string;
  lastName: string;
  nationalIdNumber: string;
  password: string;
  pin?: string;
  deviceName: string;
  hardwareId: string;
  platform: Platform;
}

export interface CreateWalletRequestDto {
  configId?: string;
  walletType: WalletType;
  walletCurrency: CurrencyCode;
  userId: string;
  configName?: string;
}

export interface TokenAllocationConfigRequestDto {
  configName: string;
  walletType: WalletType;
  densityThreshold: string;
  slidingWindowSize: number;
  maxTokenCount: number;
  minSingleTokenValue: string;
  maxSingleTokenValue: string;
  maxTransfersPerToken: number;
  tokenLifetimeHours: number;
  allowOverpayment?: boolean;
  maxOverpaymentThreshold?: string;
  denominationIds: string[];
}

export interface TokenDenominationRequestDto {
  value: string;
  currencyCode: string;
  priorityOrder: number;
  densityWeight?: string;
  minAllocationAmount?: string;
  maxAllocationAmount?: string;
}

export interface WalletConfigCreateRequestDto {
  walletType: WalletType;
  dailySpendingLimit?: string;
  monthlySpendingLimit?: string;
  maxSingleTransaction?: string;
  maxOfflineBalance?: string;
  keyRotationPeriodDays?: number;
  requiresBiometricForOffline?: boolean;
  pinMaxAttempts?: number;
  offlineTransactionTimeoutMinutes?: number;
  allowTokenTransfer?: boolean;
  allowMerchantPayment?: boolean;
}

export interface WalletConfigUpdateRequestDto {
  dailySpendingLimit?: string;
  monthlySpendingLimit?: string;
  maxSingleTransaction?: string;
  maxOfflineBalance?: string;
  keyRotationPeriodDays?: number;
  requiresBiometricForOffline?: boolean;
  pinMaxAttempts?: number;
  offlineTransactionTimeoutMinutes?: number;
  allowTokenTransfer?: boolean;
  allowMerchantPayment?: boolean;
  status?: WalletConfigStatus;
}

export interface FundWalletRequestDto {
  amount: string;
  currency: CurrencyCode;
  reason?: string;
}

export interface UpdateUserRequestDto {
  firstName?: string;
  lastName?: string;
  phoneNumber?: string;
  email?: string;
  nationalIdNumber?: string;
}

export interface SignatureVerifyRequestDto {
  data: string;
  signature: string;
  publicKey?: string;
  algorithm?: string;
}

// Response DTOs (simplified for now)
export interface WalletResponseDto extends Wallet {}
export interface WalletConfigResponseDto extends WalletConfig {}
export interface TokenAllocationConfigResponseDto extends TokenAllocationConfig {}
export interface TokenDenominationResponseDto extends TokenDenomination {}

// Pagination
export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

// UI Types
export interface TableColumn<T> {
  key: keyof T | string;
  header: string;
  render?: (value: any, row: T) => React.ReactNode;
  sortable?: boolean;
  filterable?: boolean;
}

export interface FilterOption {
  label: string;
  value: string;
}

export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  message: string;
  timestamp: number;
}

export type CreditStatus = 'PENDING' | 'APPROVED' | 'ACTIVE' | 'REPAID' | 'REJECTED' | 'OVERDUE';

export interface Credit {
  creditId: string;
  userId: string;
  walletId?: string;
  amount: string;
  currency: CurrencyCode;
  interestRate: string;
  status: CreditStatus;
  approvedAt: string;
  dueDate: string;
  repaidAmount: string;
  remainingAmount: string;
  comment?: string;
}

export type RiskLevel = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export interface RiskProfile {
  profileId: string;
  userId: string;
  walletId: string;
  score: number;
  level: RiskLevel;
  doubleSpendCount: number;
  failedTxCount: number;
  defaultCount: number;
  lastIncidentAt: string;
}

export type DisputeStatus = 'OPEN' | 'INVESTIGATING' | 'RESOLVED' | 'REJECTED';

export interface Dispute {
  disputeId: string;
  transactionId: string;
  walletId: string;
  amount: string;
  status: DisputeStatus;
  reason: string;
  openedAt: string;
  resolution?: string;
  resolvedAt?: string;
}

export interface AuditIntegrityResponse {
  integrityValid: boolean;
  checkedAt: string;
  message: string;
}

export interface AuditLogResponseDto extends AuditLog {}
