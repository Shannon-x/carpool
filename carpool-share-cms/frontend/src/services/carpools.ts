import { api } from './api';

export interface CarpoolData {
  title: string;
  startLocation: string;
  endLocation: string;
  departureTime: string;
  maxParticipants: number;
  pricePerPerson: number;
  status: string;
}

export const carpoolsService = {
  getAll: () => api.get('/carpools'),
  
  getById: (id: string) => api.get(`/carpools/${id}`),
  
  create: (data: CarpoolData) => api.post('/carpools', data),
  
  update: (id: string, data: Partial<CarpoolData>) => 
    api.put(`/carpools/${id}`, data),
  
  delete: (id: string) => api.delete(`/carpools/${id}`),
  
  join: (id: string) => api.post(`/carpools/${id}/join`),
  
  leave: (id: string) => api.post(`/carpools/${id}/leave`),
  
  getParticipants: (id: string) => api.get(`/carpools/${id}/participants`),
  
  search: (params: {
    startLocation?: string;
    endLocation?: string;
    date?: string;
  }) => api.get('/carpools/search', { params }),
};