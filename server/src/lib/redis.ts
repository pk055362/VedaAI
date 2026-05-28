import Redis from 'ioredis';

const redisUrl = process.env.REDIS_URL || 'redis://localhost:6379';

export const createRedisClient = (): Redis => {
  const isTLS = redisUrl.startsWith('rediss://');
  const client = new Redis(redisUrl, {
    maxRetriesPerRequest: null,
    enableReadyCheck: false,
    lazyConnect: false,
    keepAlive: 30000,
    connectTimeout: 10000,
    retryStrategy: (times) => Math.min(times * 500, 5000),
    reconnectOnError: () => true,
    ...(isTLS && { tls: { rejectUnauthorized: false } }),
  });
  return client;
};

export const redis = createRedisClient();

redis.on('connect', () => console.log('✅ Redis connected'));
redis.on('error', (err) => console.error('❌ Redis error:', err.message));