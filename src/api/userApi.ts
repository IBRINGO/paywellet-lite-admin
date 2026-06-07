import axiosInstance from './axiosInstance';
import { User, UpdateUserRequestDto, RegisterRequestDto, AccountStatus, RoleType, PaginatedResponse } from '@/types';


// TODO: connect to real backend
export const userApi = {
  getAll: async (page = 0, pageSize = 10): Promise<PaginatedResponse<User>> => {
    
    // Real implementation:
    const response = await axiosInstance.get<User[]>('/v1/admin/users', { params: { page, size: pageSize } });
    return response.data;
  },

  getById: async (userId: string): Promise<User> => {
    
    // Real implementation:
    const response = await axiosInstance.get<User>(`/v1/admin/users/${userId}`);
    return response.data;
  },

  getByPhone: async (phone: string): Promise<User> => {
    
    // Real implementation:
    const response = await axiosInstance.get<User>(`/v1/admin/users/phone/${phone}`);
    return response.data;
  },

  getByEmail: async (email: string): Promise<User> => {
    
    // Real implementation:
    const response = await axiosInstance.get<User>(`/v1/admin/users/email/${email}`);
    return response.data;
  },

  getByStatus: async (status: AccountStatus): Promise<User[]> => {
    // Real implementation:
    const response = await axiosInstance.get<User[]>(`/v1/admin/users/status/${status}`);
    return response.data;
  },

  getByRole: async (role: RoleType): Promise<User[]> => {

    // Real implementation:
    const response = await axiosInstance.get<User[]>(`/v1/admin/users/role/${role}`);
    return response.data;
  },

  update: async (userId: string, data: UpdateUserRequestDto): Promise<User> => {
    
    // Real implementation:
    const response = await axiosInstance.put<User>(`/v1/admin/users/${userId}`, data);
    return response.data;
  },

  updateStatus: async (userId: string, status: AccountStatus): Promise<void> => {

    // Real implementation:
    await axiosInstance.put(`/v1/admin/users/${userId}/status`, null, { params: { status } });
  },

  lock: async (userId: string, minutes = 30): Promise<void> => {
    
    // Real implementation:
    await axiosInstance.post(`/v1/admin/users/${userId}/lock`, null, { params: { minutes } });
  },

  unlock: async (userId: string): Promise<void> => {
    
    // Real implementation:
    await axiosInstance.post(`/v1/admin/users/${userId}/unlock`);
  },

  delete: async (userId: string): Promise<void> => {
    // Real implementation:
    await axiosInstance.delete(`/v1/admin/users/${userId}`);
  },

  create: async (data: RegisterRequestDto): Promise<User> => {

    // Real implementation:
    const response = await axiosInstance.post<User>('/v1/admin/users', data);
    return response.data;
  },

  isLocked: async (userId: string): Promise<boolean> => {
    
    // Real implementation:
    const response = await axiosInstance.get<boolean>(`/v1/admin/users/${userId}/locked`);
    return response.data;
  },
};
