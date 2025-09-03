import { createBullBoard } from '@bull-board/api';
import { BullAdapter } from '@bull-board/api/bullAdapter';
import { ExpressAdapter } from '@bull-board/express';
import { emailQueue, notificationQueue, paymentQueue, scheduledQueue } from './queue';

const serverAdapter = new ExpressAdapter();
serverAdapter.setBasePath('/admin/queues');

createBullBoard({
  queues: [
    new BullAdapter(emailQueue),
    new BullAdapter(notificationQueue),
    new BullAdapter(paymentQueue),
    new BullAdapter(scheduledQueue),
  ],
  serverAdapter: serverAdapter,
});

export const bullBoardMiddleware = serverAdapter.getRouter();