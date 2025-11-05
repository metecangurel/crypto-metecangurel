import { parseLiquidation } from '../utils/binanceParser';
import { BinanceLiquidationRaw } from '../interfaces/binance';

describe('parseLiquidation', () => {
  it('converts raw payload to normalized event', () => {
    const raw: BinanceLiquidationRaw = {
      e: 'forceOrder',
      E: 161525,
      o: {
        s: 'BTCUSDT',
        S: 'BUY',
        o: 'LIMIT',
        f: 'GTC',
        q: '0.5',
        p: '65000',
        ap: '64900',
        X: 'FILLED',
        l: '0.5',
        z: '0.5',
        T: 161525
      }
    };

    expect(parseLiquidation(raw)).toEqual({
      eventTime: 161525,
      symbol: 'BTCUSDT',
      side: 'buy',
      quantity: 0.5,
      price: 65000,
      notional: 32500,
      exchange: 'binance'
    });
  });
});
