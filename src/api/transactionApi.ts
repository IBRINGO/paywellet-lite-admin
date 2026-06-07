import axiosInstance from './axiosInstance';
import { Transaction, TransactionType, TransactionStatus, PaginatedResponse, LedgerEntry } from '@/types';

void axiosInstance;

// Mock data
const mockTransactions: Transaction[] = [
  {
    transactionId: 'tx1',
    senderWalletId: 'w1',
    receiverWalletId: 'w2',
    requestedAmount: '500.00',
    transferredAmount: '500.00',
    overpaymentAmount: '0.00',
    overpaymentStatus: 'REFUNDED',
    type: 'P2P_TRANSFER',
    status: 'COMPLETED',
    initiatedAt: '2024-06-03T08:00:00',
    completedAt: '2024-06-03T08:01:00',
    isOffline: false,
    offlineSignature: '',
    syncBatchId: '',
    transactionHash: 'hash1',
  },
  {
    transactionId: 'tx2',
    senderWalletId: 'w2',
    receiverWalletId: 'w1',
    requestedAmount: '200.00',
    transferredAmount: '200.00',
    overpaymentAmount: '0.00',
    overpaymentStatus: 'REFUNDED',
    type: 'MERCHANT_PAYMENT',
    status: 'COMPLETED',
    initiatedAt: '2024-06-03T07:30:00',
    completedAt: '2024-06-03T07:31:00',
    isOffline: true,
    offlineSignature: 'sig2',
    syncBatchId: 'batch1',
    transactionHash: 'hash2',
  },
  {
    transactionId: 'tx3',
    senderWalletId: 'w1',
    receiverWalletId: 'w2',
    requestedAmount: '1000.00',
    transferredAmount: '0.00',
    overpaymentAmount: '0.00',
    overpaymentStatus: 'PENDING_REFUND',
    type: 'P2P_TRANSFER',
    status: 'PENDING',
    initiatedAt: '2024-06-03T09:00:00',
    completedAt: '',
    isOffline: false,
    offlineSignature: '',
    syncBatchId: '',
    transactionHash: 'hash3',
  },
  {
    transactionId: 'tx4',
    senderWalletId: 'w2',
    receiverWalletId: 'w1',
    requestedAmount: '150.00',
    transferredAmount: '150.00',
    overpaymentAmount: '0.00',
    overpaymentStatus: 'REFUNDED',
    type: 'TOKEN_ALLOCATION',
    status: 'COMPLETED',
    initiatedAt: '2024-06-02T14:00:00',
    completedAt: '2024-06-02T14:01:00',
    isOffline: false,
    offlineSignature: '',
    syncBatchId: '',
    transactionHash: 'hash4',
  },
  {
    transactionId: 'tx5',
    senderWalletId: 'w1',
    receiverWalletId: 'w2',
    requestedAmount: '300.00',
    transferredAmount: '0.00',
    overpaymentAmount: '0.00',
    overpaymentStatus: 'PENDING_REFUND',
    type: 'MERCHANT_PAYMENT',
    status: 'FAILED',
    initiatedAt: '2024-06-02T10:00:00',
    completedAt: '2024-06-02T10:05:00',
    isOffline: false,
    offlineSignature: '',
    syncBatchId: '',
    transactionHash: 'hash5',
  },
];

// TODO: connect to real backend
export const transactionApi = {
  getAll: async (page = 0, pageSize = 10, filters?: {
    type?: TransactionType;
    status?: TransactionStatus;
    isOffline?: boolean;
    startDate?: string;
    endDate?: string;
  }): Promise<PaginatedResponse<Transaction>> => {

    // Real implementation:
    const response = await axiosInstance.get<Transaction[]>('/v1/admin/transactions', { 
    params: { page, size: pageSize, ...filters } 
    });
    console.log("Response Trx : ", response.data);
    return response.data;
  },

  getLedgerEntries: async (transactionId: string): Promise<LedgerEntry[]> => {
    const response = await axiosInstance.get<LedgerEntry>(`/v1/transactions/${transactionId}`);
    return response.data;
  },

  getById: async (transactionId: string): Promise<Transaction> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const transaction = mockTransactions.find(t => t.transactionId === transactionId);
        if (transaction) resolve(transaction);
        else reject(new Error('Transaction not found'));
      }, 300);
    });
    
    // Real implementation:
    // const response = await axiosInstance.get<Transaction>(`/v1/transactions/${transactionId}`);
    // return response.data;
  },
};
