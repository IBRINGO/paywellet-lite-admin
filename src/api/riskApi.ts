import axiosInstance from './axiosInstance';
import { FraudAlert, AlertType, AlertSeverity, AlertStatus, PaginatedResponse, RiskProfile, RiskLevel, Dispute } from '@/types';

void axiosInstance;

// Mock data
const mockFraudAlerts: FraudAlert[] = [
  {
    alertId: 'a1',
    walletId: 'w1',
    transactionId: 'tx1',
    alertType: 'DOUBLE_SPEND_ATTEMPT',
    severity: 'CRITICAL',
    description: 'Potential double spend detected on wallet w1',
    detectedAt: '2024-06-03T08:30:00',
    detectedBy: 'SYSTEM',
    status: 'OPEN',
    resolution: '',
    resolvedAt: '',
  },
  {
    alertId: 'a2',
    walletId: 'w2',
    transactionId: 'tx2',
    alertType: 'VELOCITY_EXCEEDED',
    severity: 'HIGH',
    description: 'Transaction velocity exceeded threshold',
    detectedAt: '2024-06-03T07:45:00',
    detectedBy: 'SYSTEM',
    status: 'INVESTIGATING',
    resolution: '',
    resolvedAt: '',
  },
  {
    alertId: 'a3',
    walletId: 'w1',
    transactionId: '',
    alertType: 'DEVICE_MISMATCH',
    severity: 'MEDIUM',
    description: 'New device detected for wallet w1',
    detectedAt: '2024-06-02T16:00:00',
    detectedBy: 'SYSTEM',
    status: 'RESOLVED',
    resolution: 'User confirmed device change',
    resolvedAt: '2024-06-02T17:00:00',
  },
];

// TODO: connect to real backend
export const riskApi = {
  getAllAlerts: async (page = 0, pageSize = 10, filters?: {
    type?: AlertType;
    severity?: AlertSeverity;
    status?: AlertStatus;
  }): Promise<PaginatedResponse<FraudAlert>> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        let filtered = [...mockFraudAlerts];
        
        if (filters?.type) {
          filtered = filtered.filter(a => a.alertType === filters.type);
        }
        if (filters?.severity) {
          filtered = filtered.filter(a => a.severity === filters.severity);
        }
        if (filters?.status) {
          filtered = filtered.filter(a => a.status === filters.status);
        }
        
        const start = page * pageSize;
        const end = start + pageSize;
        resolve({
          data: filtered.slice(start, end),
          total: filtered.length,
          page,
          pageSize,
          totalPages: Math.ceil(filtered.length / pageSize),
        });
      }, 300);
    });
    
    // Real implementation:
    // const response = await axiosInstance.get<FraudAlert[]>('/v1/risk/alerts', { 
    //   params: { page, size: pageSize, ...filters } 
    // });
    // return response.data;
  },

  resolveAlert: async (alertId: string, resolution: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const alert = mockFraudAlerts.find(a => a.alertId === alertId);
        if (alert) {
          alert.status = 'RESOLVED';
          alert.resolution = resolution;
          alert.resolvedAt = new Date().toISOString();
          resolve();
        } else reject(new Error('Alert not found'));
      }, 300);
    });
    
    // Real implementation:
    // await axiosInstance.post(`/v1/risk/alerts/${alertId}/resolve`, null, { params: { resolution } });
  },

  markFalsePositive: async (alertId: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const alert = mockFraudAlerts.find(a => a.alertId === alertId);
        if (alert) {
          alert.status = 'FALSE_POSITIVE';
          alert.resolution = 'Marked as false positive';
          alert.resolvedAt = new Date().toISOString();
          resolve();
        } else reject(new Error('Alert not found'));
      }, 300);
    });
    
    // Real implementation:
    // await axiosInstance.post(`/v1/risk/alerts/${alertId}/false-positive`);
  },

  investigateAlert: async (alertId: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const alert = mockFraudAlerts.find((a) => a.alertId === alertId);
        if (alert) {
          alert.status = 'INVESTIGATING';
          resolve();
        } else reject(new Error('Alert not found'));
      }, 300);
    });
  },

  escalateAlert: async (alertId: string): Promise<void> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const alert = mockFraudAlerts.find(a => a.alertId === alertId);
        if (alert) {
          alert.status = 'ESCALATED';
          resolve();
        } else reject(new Error('Alert not found'));
      }, 300);
    });
    
    // Real implementation:
    // await axiosInstance.post(`/v1/risk/alerts/${alertId}/escalate`);
  },
};

const mockRiskProfiles: RiskProfile[] = [
  { profileId: 'rp1', userId: '2', walletId: 'w1', score: 25, level: 'LOW', doubleSpendCount: 0, failedTxCount: 1, defaultCount: 0, lastIncidentAt: '2024-05-01T00:00:00' },
  { profileId: 'rp2', userId: '3', walletId: 'w2', score: 55, level: 'MEDIUM', doubleSpendCount: 0, failedTxCount: 3, defaultCount: 0, lastIncidentAt: '2024-06-01T00:00:00' },
  { profileId: 'rp3', userId: '4', walletId: 'w3', score: 85, level: 'HIGH', doubleSpendCount: 1, failedTxCount: 5, defaultCount: 1, lastIncidentAt: '2024-06-03T08:30:00' },
];

const mockDisputes: Dispute[] = [
  { disputeId: 'd1', transactionId: 'tx5', walletId: 'w1', amount: '300.00', status: 'OPEN', reason: 'Paiement non reçu', openedAt: '2024-06-02T11:00:00' },
  { disputeId: 'd2', transactionId: 'tx3', walletId: 'w2', amount: '1000.00', status: 'INVESTIGATING', reason: 'Montant incorrect', openedAt: '2024-06-03T10:00:00' },
];

export const riskProfilesApi = {
  getAll: async (level?: RiskLevel): Promise<RiskProfile[]> => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(level ? mockRiskProfiles.filter((p) => p.level === level) : mockRiskProfiles);
      }, 300);
    });
  },
};

export const disputesApi = {
  getAll: async (): Promise<Dispute[]> => {
    return new Promise((resolve) => {
      setTimeout(() => resolve([...mockDisputes]), 300);
    });
  },

  resolve: async (disputeId: string, resolution: string, amount?: string): Promise<Dispute> => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        const dispute = mockDisputes.find((d) => d.disputeId === disputeId);
        if (dispute) {
          dispute.status = 'RESOLVED';
          dispute.resolution = resolution + (amount ? ` | Montant: ${amount}` : '');
          dispute.resolvedAt = new Date().toISOString();
          resolve(dispute);
        } else reject(new Error('Dispute not found'));
      }, 300);
    });
  },
};
