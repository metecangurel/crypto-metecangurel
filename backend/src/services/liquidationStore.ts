import { redis } from './redisClient';
import { LiquidationEvent } from '../interfaces/binance';

const STREAM_KEY = 'liquidations:latest';
const PER_SYMBOL_ZSET_PREFIX = 'liquidations:symbol:';
const MAX_EVENTS = 200;

export async function storeLiquidation(event: LiquidationEvent): Promise<void> {
  const payload = JSON.stringify(event);
  await redis.lpush(STREAM_KEY, payload);
  await redis.ltrim(STREAM_KEY, 0, MAX_EVENTS);

  const zsetKey = `${PER_SYMBOL_ZSET_PREFIX}${event.symbol}`;
  await redis.zadd(zsetKey, event.eventTime, payload);
  await redis.zremrangebyrank(zsetKey, 0, -MAX_EVENTS - 1);
}

export async function getRecentLiquidations(limit = 50): Promise<LiquidationEvent[]> {
  const result = await redis.lrange(STREAM_KEY, 0, limit - 1);
  return result.map((item) => JSON.parse(item) as LiquidationEvent);
}
