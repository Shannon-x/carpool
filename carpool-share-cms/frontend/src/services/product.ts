import { api } from './api';
import { Product, ProductCategory } from '@/types/product';

export interface ProductQuery {
  page?: number;
  limit?: number;
  category?: ProductCategory;
  search?: string;
  isActive?: boolean;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export const productService = {
  getProducts: (query?: ProductQuery) => 
    api.get('/products', { params: query }),

  getProduct: (id: string) => 
    api.get(`/products/${id}`),

  createProduct: (data: Partial<Product>) => 
    api.post('/products', data),

  updateProduct: (id: string, data: Partial<Product>) => 
    api.put(`/products/${id}`, data),

  deleteProduct: (id: string) => 
    api.delete(`/products/${id}`),

  getProductStats: () => 
    api.get('/products/stats'),
};