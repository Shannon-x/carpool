import { api } from './api';

export interface LoginData {
  email: string;
  password: string;
  adminAccess?: boolean;
}

export interface RegisterData {
  email: string;
  password: string;
  name: string;
  phone?: string;
}

export const authService = {
  login: (data: LoginData) => api.post('/auth/login', data),
  
  register: (data: RegisterData) => api.post('/auth/register', data),
  
  refreshToken: (refreshToken: string) => 
    api.post('/auth/refresh-token', { refreshToken }),
  
  getProfile: () => api.get('/auth/profile'),
  
  updateProfile: (data: any) => api.put('/auth/profile', data),
  
  changePassword: (currentPassword: string, newPassword: string) =>
    api.post('/auth/change-password', { currentPassword, newPassword }),
  
  forgotPassword: (email: string) => 
    api.post('/auth/forgot-password', { email }),
  
  resetPassword: (token: string, password: string) =>
    api.post('/auth/reset-password', { token, password }),
  
  verifyEmail: (token: string) =>
    api.get('/auth/verify-email', { params: { token } }),
};