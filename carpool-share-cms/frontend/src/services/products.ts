import { api } from './api';

export interface ProductData {
  name: string;
  category: string;
  price: number;
  status: string;
  description?: string;
  stock: number;
}

export const productsService = {
  getAll: () => api.get('/products'),
  
  getById: (id: string) => api.get(`/products/${id}`),
  
  create: (data: ProductData) => api.post('/products', data),
  
  update: (id: string, data: Partial<ProductData>) => 
    api.put(`/products/${id}`, data),
  
  delete: (id: string) => api.delete(`/products/${id}`),
  
  search: (query: string) => 
    api.get('/products/search', { params: { q: query } }),
};