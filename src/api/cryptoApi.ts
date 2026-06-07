import axiosInstance from './axiosInstance';
import { ServerKey, ServerKeyPurpose, ServerKeyStatus, CertificateAuthority, Certificate } from '@/types';

void axiosInstance;

// Mock data
const mockServerKeys: ServerKey[] = [
  {
    serverKeyId: 'sk1',
    keyPurpose: 'TOKEN_SIGNING',
    publicKeyPem: '-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA...\n-----END PUBLIC KEY-----',
    privateKeyEncrypted: 'encrypted',
    keyAlgorithm: 'RSA',
    createdAt: '2024-01-01T00:00:00',
    expiresAt: '2025-01-01T00:00:00',
    rotatedAt: '',
    status: 'ACTIVE',
    kmsReference: 'kms-ref-1',
    walletId: '',
  },
  {
    serverKeyId: 'sk2',
    keyPurpose: 'API_SIGNING',
    publicKeyPem: '-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA...\n-----END PUBLIC KEY-----',
    privateKeyEncrypted: 'encrypted',
    keyAlgorithm: 'RSA',
    createdAt: '2024-02-01T00:00:00',
    expiresAt: '2025-02-01T00:00:00',
    rotatedAt: '',
    status: 'ACTIVE',
    kmsReference: 'kms-ref-2',
    walletId: '',
  },
];

const mockCA: CertificateAuthority = {
  caId: 'ca1',
  caName: 'PayWallet Root CA',
  publicKeyPem: '-----BEGIN PUBLIC KEY-----\nMIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA...\n-----END PUBLIC KEY-----',
  caCertificatePem: '-----BEGIN CERTIFICATE-----\nMIIDXTCCAkWgAwIBAgIJAJC1HiIAZAiUMA0GCSqGSIb3DQEBCwUAMEUxCzAJBgNV...\n-----END CERTIFICATE-----',
  createdAt: '2024-01-01T00:00:00',
  expiresAt: '2034-01-01T00:00:00',
  keyAlgorithm: 'RSA',
  status: 'ACTIVE',
};

const mockCertificates: Certificate[] = [
  {
    certificateId: 'cert1',
    walletId: 'w1',
    certificatePem: '-----BEGIN CERTIFICATE-----\nMIIDXTCCAkWgAwIBAgIJAJC1HiIAZAiUMA0GCSqGSIb3DQEBCwUAMEUxCzAJBgNV...\n-----END CERTIFICATE-----',
    thumbprint: 'abc123',
    issuerCaId: 'ca1',
    issuedAt: '2024-02-20T14:45:00',
    expiresAt: '2025-02-20T14:45:00',
    revokedAt: '',
    status: 'VALID',
    revocationReason: '',
  },
];

// TODO: connect to real backend
export const cryptoApi = {
  // Server Key endpoints
  generateKey: async (purpose: ServerKeyPurpose, walletId?: string): Promise<ServerKey> => {
   
    
    // Real implementation:
    const response = await axiosInstance.post<ServerKey>('/v1/admin/crypto/keys/generate', null, { 
    params: { purpose, walletId } 
    });
    return response.data;
  },

  getAllCertificates: async (): Promise<Certificate[]> => {
    // Real implementation:
    const response = await axiosInstance.get<Certificate[]>('/v1/admin/certificates');
    return response.data;
  },

  getActiveKey: async (purpose: ServerKeyPurpose): Promise<ServerKey> => {
     // Real implementation:
    const response = await axiosInstance.get<ServerKey>('/v1/admin/crypto/keys/active', { params: { purpose } });
    return response.data;
    
  },

  getKeyById: async (keyId: string): Promise<ServerKey> => {
     // Real implementation:
    const response = await axiosInstance.get<ServerKey>(`/v1/admin/crypto/keys/${keyId}`);
    return response.data;
    
  },

  getKeysByPurpose: async (purpose: ServerKeyPurpose): Promise<ServerKey[]> => {
     // Real implementation:
    const response = await axiosInstance.get<ServerKey[]>(`/v1/admin/crypto/keys/purpose/${purpose}`);
    return response.data;
    
  },

  getKeysByStatus: async (status: ServerKeyStatus): Promise<ServerKey[]> => {

    
    // Real implementation:
    const response = await axiosInstance.get<ServerKey[]>(`/v1/admin/crypto/keys/status/${status}`);
    return response.data;
  },

  revokeKey: async (keyId: string, _reason: string): Promise<void> => {
 
    // Real implementation:
    await axiosInstance.post(`/v1/admin/crypto/keys/${keyId}/revoke`, null, { params: { _reason } });
  },

  getPublicKey: async (keyId: string): Promise<{ publicKeyPem: string }> => {

    // Real implementation:
    const response = await axiosInstance.get<{ publicKeyPem: string }>(`/v1/admin/crypto/keys/${keyId}/public`);
    return response.data;
  },

  getAllKeys: async (): Promise<ServerKey[]> => {
    // Real implementation:
    const response = await axiosInstance.get<ServerKey[]>('/v1/admin/crypto/keys');
    return response.data;
  },

  deleteKey: async (keyId: string): Promise<void> => {
    // Real implementation:
    await axiosInstance.delete(`/v1/admin/crypto/keys/${keyId}`);
  },

  // Certificate Authority endpoints
  initializeCA: async (caName: string): Promise<CertificateAuthority> => {

    
    // Real implementation:
    const response = await axiosInstance.post<CertificateAuthority>('/v1/admin/certificates/ca/initialize', null, { 
      params: { caName } 
    });
    return response.data;
  },

  getActiveCA: async (): Promise<CertificateAuthority> => {
    // Real implementation:
    const response = await axiosInstance.get<CertificateAuthority>('/v1/admin/certificates/ca/active');
    return response.data;
    
    // Real implementation:
    // const response = await axiosInstance.get<CertificateAuthority>('/v1/admin/certificates/ca/active');
    // return response.data;
  },

  // Certificate endpoints
  issueCertificate: async (walletId: string, caId: string): Promise<Certificate> => {

    
    // Real implementation:
    const response = await axiosInstance.post<Certificate>('/v1/admin/certificates/issue', null, { 
      params: { walletId, caId } 
    });
    return response.data;
  },

  getCertificate: async (certId: string): Promise<Certificate> => {
    
    // Real implementation:
    const response = await axiosInstance.get<Certificate>(`/v1/admin/certificates/${certId}`);
    return response.data;
  },

  validateCertificate: async (_certId: string): Promise<void> => {
  
    // Real implementation:
    await axiosInstance.post(`/v1/admin/certificates/${_certId}/validate`);
  },

  revokeCertificate: async (certId: string, reason: string): Promise<void> => {
    // Real implementation:
    await axiosInstance.post(`/v1/admin/certificates/${certId}/revoke`, null, { params: { reason } });
  },

  getCertificatesByWallet: async (walletId: string): Promise<Certificate[]> => {
   
    // Real implementation:
    const response = await axiosInstance.get<Certificate[]>(`/v1/admin/certificates/wallet/${walletId}`);

    console.log("Cert Response : ", response.data);

    return response.data;
  },
};
