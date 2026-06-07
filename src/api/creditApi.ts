import axiosInstance from './axiosInstance';
import { Credit, PaginatedResponse } from '@/types';

void axiosInstance;

// Mock data for credits
const mockCredits: Credit[] = [
  {
    creditId: 'c1',
    userId: '2',
    walletId: 'w1',
    amount: '5000.00',
    currency: 'MAD',
    interestRate: '5.0',
    status: 'ACTIVE',
    approvedAt: '2024-05-01T00:00:00',
    dueDate: '2024-08-01T00:00:00',
    repaidAmount: '1000.00',
    remainingAmount: '4000.00',
  },
  {
    creditId: 'c2',
    userId: '3',
    walletId: 'w2',
    amount: '10000.00',
    currency: 'MAD',
    interestRate: '4.5',
    status: 'ACTIVE',
    approvedAt: '2024-04-15T00:00:00',
    dueDate: '2024-07-15T00:00:00',
    repaidAmount: '5000.00',
    remainingAmount: '5000.00',
  },
  {
    creditId: 'c3',
    userId: '4',
    walletId: 'w3',
    amount: '2000.00',
    currency: 'MAD',
    interestRate: '6.0',
    status: 'OVERDUE',
    approvedAt: '2024-03-01T00:00:00',
    dueDate: '2024-05-01T00:00:00',
    repaidAmount: '500.00',
    remainingAmount: '1500.00',
  },
  {
    creditId: 'c4',
    userId: '2',
    walletId: 'w1',
    amount: '3000.00',
    currency: 'MAD',
    interestRate: '5.5',
    status: 'PENDING',
    approvedAt: '',
    dueDate: '2024-09-01T00:00:00',
    repaidAmount: '0.00',
    remainingAmount: '3000.00',
  },
];

// TODO: connect to real backend
export const creditApi = {
  getAll: async (page = 0, pageSize = 10): Promise<PaginatedResponse<Credit>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const start = page * pageSize;
        const end = start + pageSize;
        resolve({
          data: mockCredits.slice(start, end),
          total: mockCredits.length,
          page,
          pageSize,
          totalPages: Math.ceil(mockCredits.length / pageSize),
        });
      }, 300);
    });
    
    // Real implementation:
    // const response = await axiosInstance.get('/v1/credits', { params: { page, size: pageSize } });
    // return response.data;
  },

  getById: async (creditId: string): Promise<Credit> => {
    return new Promise<Credit>((resolve, reject) => {
      setTimeout(() => {
        const credit = mockCredits.find(c => c.creditId === creditId);
        if (credit) resolve(credit);
        else reject(new Error('Credit not found'));
      }, 300);
    });
    
    // Real implementation:
    // const response = await axiosInstance.get(`/v1/credits/${creditId}`);
    // return response.data;
  },

  approve: async (creditId: string) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const credit = mockCredits.find(c => c.creditId === creditId);
        if (credit) {
          credit.status = 'ACTIVE';
          resolve(credit);
        } else reject(new Error('Credit not found'));
      }, 300);
    });
    
    // Real implementation:
    // const response = await axiosInstance.post(`/v1/credits/${creditId}/approve`);
    // return response.data;
  },

  create: async (data: { userId: string; walletId: string; amount: string; interestRate: string; dueDate: string }) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const credit: Credit = {
          creditId: 'c' + Date.now(),
          userId: data.userId,
          walletId: data.walletId,
          amount: data.amount,
          currency: 'MAD',
          interestRate: data.interestRate,
          status: 'PENDING',
          approvedAt: '',
          dueDate: data.dueDate,
          repaidAmount: '0.00',
          remainingAmount: data.amount,
        };
        mockCredits.push(credit);
        resolve(credit);
      }, 300);
    });
  },

  remind: async (creditId: string) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const credit = mockCredits.find((c) => c.creditId === creditId);
        if (credit && credit.status === 'OVERDUE') resolve(credit);
        else reject(new Error('Credit not overdue'));
      }, 300);
    });
  },

  reject: async (creditId: string, _reason: string) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const credit = mockCredits.find(c => c.creditId === creditId);
        if (credit) {
          credit.status = 'REJECTED';
          resolve(credit);
        } else reject(new Error('Credit not found'));
      }, 300);
    });
    
    // Real implementation:
    // const response = await axiosInstance.post(`/v1/credits/${creditId}/reject`, null, { params: { reason } });
    // return response.data;
  },
};
