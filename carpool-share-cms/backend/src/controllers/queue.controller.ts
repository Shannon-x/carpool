import { Request, Response } from 'express';
import { AuthRequest } from '../middlewares/auth';
import { 
  emailQueue, 
  notificationQueue, 
  paymentQueue, 
  scheduledQueue,
  getQueueStats 
} from '../config/queue';
import Bull from 'bull';

// Get statistics for all queues
export const getQueuesStats = async (req: Request, res: Response) => {
  try {
    const queues = {
      email: emailQueue,
      notification: notificationQueue,
      payment: paymentQueue,
      scheduled: scheduledQueue,
    };

    const stats: any = {};

    for (const [name, queue] of Object.entries(queues)) {
      stats[name] = await getQueueStats(queue);
    }

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: 'Failed to get queue stats'
    });
  }
};

// Get detailed information for a specific queue
export const getQueueDetails = async (req: Request, res: Response) => {
  const { queueName } = req.params;
  const { status = 'waiting', limit = 20, start = 0 } = req.query;

  const queues: Record<string, Bull.Queue> = {
    email: emailQueue,
    notification: notificationQueue,
    payment: paymentQueue,
    scheduled: scheduledQueue,
  };

  const queue = queues[queueName];

  if (!queue) {
    return res.status(404).json({
      success: false,
      error: 'Queue not found',
    });
  }

  let jobs: Bull.Job[] = [];

  switch (status) {
    case 'waiting':
      jobs = await queue.getWaiting(Number(start), Number(start) + Number(limit));
      break;
    case 'active':
      jobs = await queue.getActive(Number(start), Number(start) + Number(limit));
      break;
    case 'completed':
      jobs = await queue.getCompleted(Number(start), Number(start) + Number(limit));
      break;
    case 'failed':
      jobs = await queue.getFailed(Number(start), Number(start) + Number(limit));
      break;
    case 'delayed':
      jobs = await queue.getDelayed(Number(start), Number(start) + Number(limit));
      break;
  }

  const stats = await getQueueStats(queue);

  res.json({
    success: true,
    data: {
      queue: queueName,
      stats,
      jobs: jobs.map(job => ({
        id: job.id,
        name: job.name,
        data: job.data,
        opts: job.opts,
        progress: job.progress(),
        delay: (job as any).delay,
        timestamp: job.timestamp,
        attemptsMade: job.attemptsMade,
        failedReason: job.failedReason,
        stacktrace: job.stacktrace,
        returnvalue: job.returnvalue,
        finishedOn: job.finishedOn,
        processedOn: job.processedOn,
      })),
    },
  });
};

// Retry failed jobs
export const retryFailedJobs = async (req: Request, res: Response) => {
  const { queueName } = req.params;
  const { jobIds } = req.body;

  const queues: Record<string, Bull.Queue> = {
    email: emailQueue,
    notification: notificationQueue,
    payment: paymentQueue,
    scheduled: scheduledQueue,
  };

  const queue = queues[queueName];

  if (!queue) {
    return res.status(404).json({
      success: false,
      error: 'Queue not found',
    });
  }

  const results = [];

  for (const jobId of jobIds) {
    try {
      const job = await queue.getJob(jobId);
      if (job && (await job.isFailed())) {
        await job.retry();
        results.push({ jobId, status: 'retried' });
      } else {
        results.push({ jobId, status: 'not_found_or_not_failed' });
      }
    } catch (error: any) {
      results.push({ jobId, status: 'error', error: error.message });
    }
  }

  res.json({
    success: true,
    data: { results },
  });
};

// Clean queue
export const cleanQueue = async (req: Request, res: Response) => {
  const { queueName } = req.params;
  const { status = 'completed', grace = 3600000 } = req.body; // Default 1 hour

  const queues: Record<string, Bull.Queue> = {
    email: emailQueue,
    notification: notificationQueue,
    payment: paymentQueue,
    scheduled: scheduledQueue,
  };

  const queue = queues[queueName];

  if (!queue) {
    return res.status(404).json({
      success: false,
      error: 'Queue not found',
    });
  }

  const removed = await queue.clean(Number(grace), status as any);

  res.json({
    success: true,
    data: {
      removed,
      message: `Removed ${removed.length} ${status} jobs older than ${grace}ms`,
    },
  });
};

// Pause/resume queue
export const toggleQueuePause = async (req: Request, res: Response) => {
  const { queueName } = req.params;
  const { pause } = req.body;

  const queues: Record<string, Bull.Queue> = {
    email: emailQueue,
    notification: notificationQueue,
    payment: paymentQueue,
    scheduled: scheduledQueue,
  };

  const queue = queues[queueName];

  if (!queue) {
    return res.status(404).json({
      success: false,
      error: 'Queue not found',
    });
  }

  if (pause) {
    await queue.pause();
  } else {
    await queue.resume();
  }

  const isPaused = await queue.isPaused();

  res.json({
    success: true,
    data: {
      queue: queueName,
      paused: isPaused,
    },
  });
};

// Add job to queue
export const addJobToQueue = async (req: Request, res: Response) => {
  const { queueName } = req.params;
  const { jobName, data, options } = req.body;

  const queues: Record<string, Bull.Queue> = {
    email: emailQueue,
    notification: notificationQueue,
    payment: paymentQueue,
    scheduled: scheduledQueue,
  };

  const queue = queues[queueName];

  if (!queue) {
    return res.status(404).json({
      success: false,
      error: 'Queue not found',
    });
  }

  const job = await queue.add(jobName, data, options);

  res.json({
    success: true,
    data: {
      jobId: job.id,
      queue: queueName,
      name: jobName,
    },
  });
};