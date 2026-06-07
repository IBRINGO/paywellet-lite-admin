import axiosInstance from './axiosInstance';
import { AuthResponse, RegisterRequestDto } from '@/types';


// TODO: connect to real backend
export const authApi = {
  login: async (_phoneNumber: string, _password: string): Promise<AuthResponse> => {
    // Mock response
    /*
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          accessToken: 'mock-jwt-token-' + Date.now(),
          refreshToken: 'mock-refresh-token-' + Date.now(),
          tokenType: 'Bearer',
          expiresIn: 3600,
          userId: 'mock-user-id',
          deviceId: 'mock-device-id',
          role: 'ADMIN',
        });
      }, 500);
    });
    */
    
    // Real implementation:
    const deviceId = "f47ac10b-58cc-4372-a567-0e02b2c3d479";
    const response = await axiosInstance.post<AuthResponse>('/v1/auth/login', { phoneNumber: _phoneNumber, password: _password, hardwareId: deviceId });
    return response.data;
  },

  register: async (data: RegisterRequestDto): Promise<AuthResponse> => {
    // Mock response
    /*
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          accessToken: 'mock-jwt-token-' + Date.now(),
          refreshToken: 'mock-refresh-token-' + Date.now(),
          tokenType: 'Bearer',
          expiresIn: 3600,
          userId: 'mock-user-id',
          deviceId: 'mock-device-id',
          role: data.role || 'CUSTOMER',
        });
      }, 500);
    });
    */
    // Real implementation:
    const response = await axiosInstance.post<AuthResponse>('/v1/auth/register', data);
    return response.data;
  },

  refresh: async (refreshToken: string): Promise<AuthResponse> => {
    // Mock response
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          accessToken: 'mock-jwt-token-' + Date.now(),
          refreshToken: refreshToken,
          tokenType: 'Bearer',
          expiresIn: 3600,
          userId: 'mock-user-id',
          deviceId: 'mock-device-id',
          role: 'ADMIN',
        });
      }, 300);
    });
    
    // Real implementation:
    // const response = await axiosInstance.post<AuthResponse>('/v1/auth/refresh', {}, {
    //   headers: { 'X-Refresh-Token': refreshToken }
    // });
    // return response.data;
  },

  logout: async (): Promise<void> => {
    // Mock response
    return new Promise((resolve) => {
      setTimeout(() => resolve(), 300);
    });
    
    // Real implementation:
    // await axiosInstance.post('/v1/auth/logout');
  },

  logoutAll: async (): Promise<void> => {
    // Mock response
    return new Promise((resolve) => {
      setTimeout(() => resolve(), 300);
    });
    
    // Real implementation:
    // await axiosInstance.post('/v1/auth/logout-all');
  },
};
