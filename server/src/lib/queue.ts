import { Queue } from 'bullmq';

export const QUEUE_NAME = 'assessment-generation';

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';
const isTLS = redisUrl.startsWith('rediss://');

function getRedisConnection() {
  const u = new URL(redisUrl);
  return {
    host: u.hostname,
    port: Number(u.port) || (isTLS ? 6380 : 6379),
    ...(u.password ? { password: decodeURIComponent(u.password) } : {}),
    ...(isTLS ? { tls: { rejectUnauthorized: false } } : {}),
    maxRetriesPerRequest: null as null,
    enableReadyCheck: false,
    connectTimeout: 10000,
  };
}

export const assessmentQueue = new Queue(QUEUE_NAME, {
  connection: getRedisConnection(),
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
