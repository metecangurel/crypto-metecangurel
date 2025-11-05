jest.mock('ioredis', () => require('ioredis-mock'));

declare module 'ioredis-mock';

import { redis } from '../services/redisClient';
import { storeLiquidation, getRecentLiquidations } from '../services/liquidationStore';
import { LiquidationEvent } from '../interfaces/binance';

describe('liquidationStore', () => {
  beforeEach(async () => {
    await redis.flushall();
  });

  it('stores and retrieves recent events', async () => {
    const event: LiquidationEvent = {
      eventTime: Date.now(),
      symbol: 'ETHUSDT',
      side: 'sell',
      quantity: 1,
      price: 3500,
      notional: 3500,
      exchange: 'binance'
    };

    await storeLiquidation(event);
    const result = await getRecentLiquidations();

    expect(result).toHaveLength(1);
    expect(result[0]).toEqual(event);
  });
});
