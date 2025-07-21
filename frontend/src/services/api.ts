import axios from 'axios';
import { useAuthStore } from '../stores/authStore';
import toast from 'react-hot-toast';

// 创建 axios 实例
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 请求拦截器 - 添加认证头
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器 - 处理错误
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    const { response } = error;
    
    if (response?.status === 401) {
      // 未授权，清除认证状态
      useAuthStore.getState().logout();
      toast.error('登录已过期，请重新登录');
      window.location.href = '/login';
    } else if (response?.status === 429) {
      toast.error('请求过于频繁，请稍后再试');
    } else if (response?.status >= 500) {
      toast.error('服务器错误，请稍后再试');
    } else if (response?.data?.error) {
      toast.error(response.data.error);
    } else {
      toast.error('网络错误，请检查网络连接');
    }
    
    return Promise.reject(error);
  }
);

export default api;