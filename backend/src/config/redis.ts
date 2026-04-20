import Redis from 'ioredis';
import { env } from './env';

export const redis = new Redis(env.REDIS_URL, {
  maxRetriesPerRequest: null,
  enableReadyCheck: false,
  lazyConnect: true,
  retryStrategy: () => null, // no reintentar si no hay Redis disponible
});

redis.on('connect', () => {
  console.log('✅ Redis connected');
});

let redisErrorLogged = false;
redis.on('error', (err) => {
  if (redisErrorLogged) return;
  redisErrorLogged = true;
  if (process.env.NODE_ENV !== 'production') {
    console.warn('⚠️  Redis not available (optional in development):', err.message);
  } else {
    console.error('❌ Redis connection error:', err.message);
  }
});
