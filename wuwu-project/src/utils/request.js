import axios from 'axios';
import { authUtils } from '@/utils/auth.js';

// 创建普通用户axios实例
const userRequest = axios.create({
  baseURL: '/api/user', // 使用代理路径
  timeout: 5000
});

// 创建管理员axios实例
const adminRequest = axios.create({
  baseURL: '/api/admin', // 使用代理路径
  timeout: 5000
});

// 清理token中的空白字符
const cleanToken = (token) => {
  if (token && typeof token === 'string') {
    return token.trim().replace(/\s+/g, '');
  }
  return token;
};

// 用户请求拦截器
userRequest.interceptors.request.use(
  config => {
    const token = authUtils.getToken();
    const cleanAuthToken = cleanToken(token);
    if (cleanAuthToken) {
      config.headers['Authorization'] = `Bearer ${cleanAuthToken}`;
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// 管理员请求拦截器
adminRequest.interceptors.request.use(
  config => {
    const adminToken = localStorage.getItem('adminToken');
    const cleanAdminToken = cleanToken(adminToken);
    if (cleanAdminToken) {
      console.log('adminToken', cleanAdminToken);
      config.headers['Authorization'] = `Bearer ${cleanAdminToken}`;
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// 响应拦截器
const setupResponseInterceptor = (requestInstance) => {
  requestInstance.interceptors.response.use(
    response => {
      return response;
    },
    error => {
      if (error.response && error.response.status === 401) {
        // 根据实例类型决定清除哪种token
        if (requestInstance === adminRequest) {
          localStorage.removeItem('adminToken');
        } else {
          authUtils.removeToken();
        }
      }
      return Promise.reject(error);
    }
  );
};

setupResponseInterceptor(userRequest);
setupResponseInterceptor(adminRequest);

export { userRequest, adminRequest };
