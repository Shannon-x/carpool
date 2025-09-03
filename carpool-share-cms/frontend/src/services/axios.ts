import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3001/api/v1';

const instance = axios.create({
  baseURL: API_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
instance.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
instance.interceptors.response.use(
  (response) => {
    return response.data;
  },
  (error) => {
    if (error.response?.status === 401) {
      // 检查当前路径是否已经是登录页
      const currentPath = window.location.pathname;
      const isAdminPath = currentPath.includes('/x7K9mN3pQ5sT8vW2');
      const isLoginPage = currentPath.includes('/login');
      
      // 如果已经在登录页，不要重定向
      if (isLoginPage) {
        return Promise.reject(error);
      }
      
      localStorage.removeItem('token');
      localStorage.removeItem('refreshToken');
      
      // 清除auth store的状态
      const authStorage = localStorage.getItem('auth-storage');
      if (authStorage) {
        try {
          const authState = JSON.parse(authStorage);
          authState.state.isAuthenticated = false;
          authState.state.user = null;
          authState.state.accessToken = null;
          authState.state.refreshToken = null;
          localStorage.setItem('auth-storage', JSON.stringify(authState));
        } catch (e) {
          localStorage.removeItem('auth-storage');
        }
      }
      
      // 根据路径决定重定向目标
      if (isAdminPath) {
        window.location.href = '/x7K9mN3pQ5sT8vW2/login';
      } else {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default instance;