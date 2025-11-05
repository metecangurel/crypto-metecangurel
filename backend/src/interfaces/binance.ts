export interface BinanceLiquidationRaw {
  e: string; // Event type
  E: number; // Event time
  o: {
    s: string; // Symbol
    S: 'BUY' | 'SELL'; // Side
    o: string; // Order type
    f: string; // Time in force
    q: string; // Original quantity
    p: string; // Price
    ap: string; // Average price
    X: string; // Order status
    l: string; // Last filled quantity
    z: string; // Filled accumulation quantity
    T: number; // Order trade time
  };
}

export interface LiquidationEvent {
  eventTime: number;
  symbol: string;
  side: 'buy' | 'sell';
  quantity: number;
  price: number;
  notional: number;
  exchange: 'binance';
}
