import axios from 'axios';
import { useAuthStore } from '@/store/auth';
import toast from 'react-hot-toast';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api/v1';

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    const originalRequest = error.config;

    // 处理网络错误
    if (!error.response) {
      toast.error('网络连接失败，请检查网络');
      return Promise.reject(error);
    }

    // 处理非 JSON 响应
    if (error.response && error.response.data instanceof Blob) {
      try {
        const text = await error.response.data.text();
        console.error('Non-JSON response:', text);
        toast.error('服务器响应格式错误');
        return Promise.reject(new Error('Invalid response format'));
      } catch (e) {
        console.error('Error reading response:', e);
      }
    }

    if (error.response?.status === 401 && !originalRequest._retry) {
      // 如果是登录请求本身，不要尝试刷新token
      if (originalRequest.url?.includes('/auth/login')) {
        return Promise.reject(error);
      }
      
      originalRequest._retry = true;

      try {
        const refreshToken = useAuthStore.getState().refreshToken;
        if (!refreshToken) {
          throw new Error('No refresh token');
        }

        const response = await axios.post('/auth/refresh-token', {
          refreshToken,
        });

        const { accessToken, refreshToken: newRefreshToken } = response.data.data;
        useAuthStore.getState().setTokens(accessToken, newRefreshToken);

        originalRequest.headers.Authorization = `Bearer ${accessToken}`;
        return api(originalRequest);
      } catch (refreshError) {
        useAuthStore.getState().logout();
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    // 处理其他错误
    if (error.response?.data?.error) {
      const errorMessage = error.response.data.error;
      if (typeof errorMessage === 'string') {
        toast.error(errorMessage);
      }
    } else if (error.response?.status >= 500) {
      toast.error('服务器错误，请稍后重试');
    }

    return Promise.reject(error);
  }
);