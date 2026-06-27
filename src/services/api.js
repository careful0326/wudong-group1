import axios from 'axios';

// 使用 json-server 作为模拟数据库
const API_BASE_URL = 'http://localhost:3001';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// 请求拦截器
api.interceptors.request.use(
  (config) => {
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// 响应拦截器
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

// ============ 分类 API ============
export const categoryAPI = {
  // 获取所有分类
  getAll: () => api.get('/categories'),
  // 获取单个分类
  getById: (id) => api.get(`/categories/${id}`),
  // 创建分类
  create: (data) => api.post('/categories', data),
  // 更新分类
  update: (id, data) => api.patch(`/categories/${id}`, data),
  // 删除分类
  delete: (id) => api.delete(`/categories/${id}`),
};

// ============ 商品 API ============
export const productAPI = {
  getAll: () => api.get('/products'),
  getById: (id) => api.get(`/products/${id}`),
  create: (data) => api.post('/products', data),
  update: (id, data) => api.patch(`/products/${id}`, data),
  delete: (id) => api.delete(`/products/${id}`),
};

// ============ SKU API ============
export const skuAPI = {
  getAll: () => api.get('/skus'),
  getByProductId: (productId) => api.get(`/skus?productId=${productId}`),
  create: (data) => api.post('/skus', data),
  update: (id, data) => api.patch(`/skus/${id}`, data),
  delete: (id) => api.delete(`/skus/${id}`),
};

// ============ 订单 API ============
export const orderAPI = {
  getAll: () => api.get('/orders'),
  getById: (id) => api.get(`/orders/${id}`),
  create: (data) => api.post('/orders', data),
  update: (id, data) => api.patch(`/orders/${id}`, data),
  delete: (id) => api.delete(`/orders/${id}`),
};

// ============ 评价 API ============
export const reviewAPI = {
  getAll: () => api.get('/reviews'),
  getById: (id) => api.get(`/reviews/${id}`),
  create: (data) => api.post('/reviews', data),
  update: (id, data) => api.patch(`/reviews/${id}`, data),
  delete: (id) => api.delete(`/reviews/${id}`),
};

export default api;