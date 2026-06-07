import axiosInstance from './axiosInstance';
import { Wallet, WalletConfig, WalletResponseDto, WalletConfigResponseDto, WalletConfigCreateRequestDto, WalletConfigUpdateRequestDto, FundWalletRequestDto, CreateWalletRequestDto, WalletType, WalletConfigStatus } from '@/types';


// TODO: connect to real backend
export const walletApi = {
  // Admin Wallet endpoints
  getAll: async (): Promise<WalletResponseDto[]> => {

    // Real implementation:
    const response = await axiosInstance.get<WalletResponseDto[]>('/v1/admin/wallets');
    console.log(response.data);
    return response.data;
  },

  // Dans walletApi
  create: async (data: CreateWalletRequestDto): Promise<WalletResponseDto> => {
    console.log("Sent data ", data);
    const response = await axiosInstance.post<WalletResponseDto>(`/v1/admin/wallets/${data.userId}`, data);
    return response.data;
  },

  getPending: async (): Promise<WalletResponseDto[]> => {
    
    // Real implementation:
    const response = await axiosInstance.get<WalletResponseDto[]>('/v1/admin/wallets/pending');
    return response.data;
  },

  getByUserId: async (userId: string): Promise<WalletResponseDto[]> => {
    // Real implementation:
    const response = await axiosInstance.get<WalletResponseDto[]>(`/v1/admin/wallets/user/${userId}`);
    return response.data;
  },

  getById: async (id: string): Promise<WalletResponseDto> => {
    // Real implementation:
    const response = await axiosInstance.get<WalletResponseDto>(`/v1/admin/wallets/${id}`);
    return response.data;
  },

  getConfig: async (id: string): Promise<WalletConfigResponseDto> => {

    
    // Real implementation:
    const response = await axiosInstance.get<WalletConfigResponseDto>(`/v1/admin/wallets/${id}/config`);

    console.log("Config Response: ", response.data);

    return response.data;
  },

  approve: async (id: string, _notes?: string): Promise<WalletResponseDto> => {

    
    // Real implementation:
    const response = await axiosInstance.post<WalletResponseDto>(`/v1/admin/wallets/${id}/approve`, null, { params: { notes } });
    return response.data;
  },

  reject: async (id: string, reason: string): Promise<WalletResponseDto> => {

    // Real implementation:
    const response = await axiosInstance.post<WalletResponseDto>(`/v1/admin/wallets/${id}/reject`, null, { params: { reason } });
    return response.data;
  },

  configure: async (_id: string, _data: WalletConfigUpdateRequestDto): Promise<void> => {
    
    // Real implementation:
    await axiosInstance.put(`/v1/admin/wallets/${id}/configure`, data);
  },

  activate: async (id: string): Promise<WalletResponseDto> => {
    
    // Real implementation:
    const response = await axiosInstance.post<WalletResponseDto>(`/v1/admin/wallets/${id}/activate`);
    return response.data;
  },

  fund: async (id: string, data: FundWalletRequestDto): Promise<void> => {
    
    // Real implementation:
    await axiosInstance.post(`/v1/admin/wallets/${id}/fund`, data);
  },

  lock: async (id: string, _reason: string): Promise<void> => {

    // Real implementation:
    await axiosInstance.post(`/v1/admin/wallets/${id}/lock`, null, { params: { reason } });
  },

  unlock: async (id: string): Promise<WalletResponseDto> => {
    
    // Real implementation:
    const response = await axiosInstance.post<WalletResponseDto>(`/v1/admin/wallets/${id}/unlock`);
    return response.data;
  },

  freeze: async (id: string, _reason: string): Promise<void> =>  {   
    // Real implementation:
    await axiosInstance.post(`/v1/admin/wallets/${id}/freeze`, null, { params: { reason } });
  },

  close: async (id: string, _reason: string): Promise<void> => {
    
    // Real implementation:
    await axiosInstance.post(`/v1/admin/wallets/${id}/close`, null, { params: { reason } });
  },

  // Wallet Config endpoints
  createConfig: async (data: WalletConfigCreateRequestDto): Promise<WalletConfigResponseDto> => {
    
    // Real implementation:
    const response = await axiosInstance.post<WalletConfigResponseDto>('/admin/wallet-configs', data);
    return response.data;
  },

  getConfigById: async (configId: string): Promise<WalletConfigResponseDto> => {
    // Real implementation:
    const response = await axiosInstance.get<WalletConfigResponseDto>(`/admin/wallet-configs/${configId}`);
    return response.data;
  },

  updateConfig: async (configId: string, data: WalletConfigUpdateRequestDto): Promise<WalletConfigResponseDto> => {
    
    // Real implementation:
    const response = await axiosInstance.put<WalletConfigResponseDto>(`/admin/wallet-configs/${configId}`, data);
    return response.data;
  },

  deprecateConfig: async (configId: string): Promise<void> => {
    
    // Real implementation:
    await axiosInstance.patch(`/admin/wallet-configs/${configId}/deprecate`);
  },

  getAllConfigs: async (status?: WalletConfigStatus): Promise<WalletConfigResponseDto[]> => {
    
    // Real implementation:
    const response = await axiosInstance.get<WalletConfigResponseDto[]>('/admin/wallet-configs', { params: { status } });
    return response.data;
  },

  getConfigsByType: async (walletType: WalletType): Promise<WalletConfigResponseDto[]> => {

    // Real implementation:
    const response = await axiosInstance.get<WalletConfigResponseDto[]>(`/admin/wallet-configs/type/${walletType}`);
    return response.data;
  },

  getActiveConfigByType: async (walletType: WalletType): Promise<WalletConfigResponseDto> => { 
    // Real implementation:
    const response = await axiosInstance.get<WalletConfigResponseDto>(`/admin/wallet-configs/type/${walletType}/active`);
    return response.data;
  },
};
