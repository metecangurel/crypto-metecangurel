import { BinanceLiquidationRaw, LiquidationEvent } from '../interfaces/binance';

export function parseLiquidation(raw: BinanceLiquidationRaw): LiquidationEvent {
  const quantity = Number(raw.o.q);
  const price = Number(raw.o.p);

  return {
    eventTime: raw.E,
    symbol: raw.o.s,
    side: raw.o.S === 'BUY' ? 'buy' : 'sell',
    quantity,
    price,
    notional: quantity * price,
    exchange: 'binance'
  };
}
