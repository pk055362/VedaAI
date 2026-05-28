import { Queue } from 'bullmq';
import { createRedisClient } from './redis';

export const QUEUE_NAME = 'assessment-generation';

export const assessmentQueue = new Queue(QUEUE_NAME, {
  connection: createRedisClient(),
  defaultJobOptions: {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 2000,
    },
    removeOnComplete: 100,
    removeOnFail: 50,
  },
});

assessmentQueue.on('error', (err) => {
  console.error('❌ Queue error:', err.message);
});
