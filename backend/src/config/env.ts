import dotenv from 'dotenv';

dotenv.config();

const requiredEnv = ['REDIS_URL', 'PORT', 'BINANCE_WS_URL'];

requiredEnv.forEach((key) => {
  if (!process.env[key]) {
    console.warn(`Environment variable ${key} is not set. Using fallback if available.`);
  }
});

export const env = {
  nodeEnv: process.env.NODE_ENV ?? 'development',
  port: Number(process.env.PORT ?? 4000),
  redisUrl: process.env.REDIS_URL ?? 'redis://localhost:6379',
  binanceWsUrl:
    process.env.BINANCE_WS_URL ?? 'wss://fstream.binance.com/ws/!forceOrder@arr',
  jwtSecret: process.env.JWT_SECRET ?? 'development-secret',
  corsOrigin: process.env.CORS_ORIGIN ?? '*'
};
