import Redis from 'ioredis';
import { env } from '../config/env';

export const redis = new Redis(env.redisUrl, {
  maxRetriesPerRequest: null,
  enableReadyCheck: true
});

redis.on('error', (error) => {
  console.error('Redis error', error);
});

redis.on('connect', () => {
  console.log('Connected to Redis');
});
