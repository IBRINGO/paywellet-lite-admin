import axiosInstance from './axiosInstance';
import { AuditLog, AuditEventType, AuditLogResponseDto, AuditIntegrityResponse } from '@/types';

export const auditApi = {
  // GET /v1/admin/audit-logs
  getAll: async (params?: {
    eventType?: AuditEventType;
    targetId?: string;
    actorId?: string;
    limit?: number;
  }): Promise<AuditLogResponseDto[]> => {
    const response = await axiosInstance.get<AuditLogResponseDto[]>('/v1/admin/audit-logs', { params });
    return response.data;
  },

  // GET /v1/admin/audit-logs/{id}
  getById: async (auditId: string): Promise<AuditLogResponseDto> => {
    const response = await axiosInstance.get<AuditLogResponseDto>(`/v1/admin/audit-logs/${auditId}`);
    return response.data;
  },

  // GET /v1/admin/audit-logs/type/{eventType}
  getByType: async (eventType: AuditEventType, limit = 100): Promise<AuditLogResponseDto[]> => {
    const response = await axiosInstance.get<AuditLogResponseDto[]>(`/v1/admin/audit-logs/type/${eventType}`, {
      params: { limit },
    });
    return response.data;
  },

  // GET /v1/admin/audit-logs/target/{targetId}
  getByTarget: async (targetId: string): Promise<AuditLogResponseDto[]> => {
    const response = await axiosInstance.get<AuditLogResponseDto[]>(`/v1/admin/audit-logs/target/${targetId}`);
    return response.data;
  },

  // GET /v1/admin/audit-logs/actor/{actorId}
  getByActor: async (actorId: string): Promise<AuditLogResponseDto[]> => {
    const response = await axiosInstance.get<AuditLogResponseDto[]>(`/v1/admin/audit-logs/actor/${actorId}`);
    return response.data;
  },

  // GET /v1/admin/audit-logs/security/fraud
  getFraudLogs: async (limit = 50): Promise<AuditLogResponseDto[]> => {
    const response = await axiosInstance.get<AuditLogResponseDto[]>('/v1/admin/audit-logs/security/fraud', {
      params: { limit },
    });
    return response.data;
  },

  // GET /v1/admin/audit-logs/security/auth-failures
  getAuthFailureLogs: async (limit = 50): Promise<AuditLogResponseDto[]> => {
    const response = await axiosInstance.get<AuditLogResponseDto[]>('/v1/admin/audit-logs/security/auth-failures', {
      params: { limit },
    });
    return response.data;
  },

  // GET /v1/admin/audit-logs/integrity/verify
  verifyIntegrity: async (): Promise<AuditIntegrityResponse> => {
    const response = await axiosInstance.get<AuditIntegrityResponse>('/v1/admin/audit-logs/integrity/verify');
    return response.data;
  },
};
