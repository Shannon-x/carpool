import { api } from './api';

export const queueService = {
  getQueuesStats: () => 
    api.get('/queues/stats'),

  getQueueDetails: (queueName: string, status: string = 'waiting') => 
    api.get(`/queues/${queueName}`, { params: { status } }),

  retryFailedJobs: (queueName: string, jobIds: string[]) => 
    api.post(`/queues/${queueName}/retry`, { jobIds }),

  cleanQueue: (queueName: string, status: string, grace: number = 3600000) => 
    api.post(`/queues/${queueName}/clean`, { status, grace }),

  toggleQueuePause: (queueName: string, pause: boolean) => 
    api.post(`/queues/${queueName}/pause`, { pause }),

  addJobToQueue: (queueName: string, jobName: string, data: any, options?: any) => 
    api.post(`/queues/${queueName}/jobs`, { jobName, data, options }),
};