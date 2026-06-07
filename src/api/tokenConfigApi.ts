import axiosInstance from './axiosInstance';
import { TokenAllocationConfig, TokenDenomination, TokenAllocationConfigRequestDto, TokenDenominationRequestDto, TokenAllocationConfigResponseDto, TokenDenominationResponseDto, WalletType } from '@/types';


// TODO: connect to real backend
export const tokenConfigApi = {
  // Token Allocation Config endpoints
  getAll: async (): Promise<TokenAllocationConfigResponseDto[]> => {
    
    // Real implementation:
    const response = await axiosInstance.get<TokenAllocationConfigResponseDto[]>('/v1/admin/token-configs');
    return response.data;
  },

  getByWalletType: async (walletType: WalletType): Promise<TokenAllocationConfigResponseDto> => {
    
    // Real implementation:
    const response = await axiosInstance.get<TokenAllocationConfigResponseDto>(`/v1/admin/token-configs/wallet-type/${walletType}`);
    return response.data;
  },

  updateByWalletType: async (walletType: WalletType, data: TokenAllocationConfigRequestDto): Promise<TokenAllocationConfigResponseDto> => {
    
    // Real implementation:
    const response = await axiosInstance.put<TokenAllocationConfigResponseDto>(`/v1/admin/token-configs/${walletType}`, data);
    return response.data;
  },

  create: async (data: TokenAllocationConfigRequestDto): Promise<TokenAllocationConfigResponseDto> => {
    // Real implementation:
    const response = await axiosInstance.post<TokenAllocationConfigResponseDto>('/v1/admin/token-configs', data);
    return response.data;
  },

  updateById: async (configId: string, data: TokenAllocationConfigRequestDto): Promise<TokenAllocationConfigResponseDto> => {
    // Real implementation:
    const response = await axiosInstance.put<TokenAllocationConfigResponseDto>(`/v1/admin/token-configs/${configId}`, data);
    return response.data;
  },

  delete: async (configId: string): Promise<void> => {
    // Real implementation:
    await axiosInstance.delete(`/v1/admin/token-configs/${configId}`);
  },

  // Token Denomination endpoints
  getAllDenominations: async (): Promise<TokenDenominationResponseDto[]> => {
    // Real implementation:
    const response = await axiosInstance.get<TokenDenominationResponseDto[]>('/v1/admin/token-configs/denominations');
    return response.data;
  },

  createDenomination: async (data: TokenDenominationRequestDto): Promise<TokenDenominationResponseDto> => {
       
    // Real implementation:
    const response = await axiosInstance.post<TokenDenominationResponseDto>('/v1/admin/token-configs/denominations', data);
    return response.data;
  },

  

  deleteDenomination: async (id: string): Promise<void> => {
    // Real implementation:
    await axiosInstance.delete(`/v1/admin/token-configs/denominations/${id}`);
  },
};
