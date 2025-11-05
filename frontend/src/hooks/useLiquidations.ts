import { useEffect, useState } from 'react';
import { io, Socket } from 'socket.io-client';

export interface LiquidationEvent {
  eventTime: number;
  symbol: string;
  side: 'buy' | 'sell';
  quantity: number;
  price: number;
  notional: number;
  exchange: 'binance';
}

export function useLiquidations(apiUrl: string) {
  const [events, setEvents] = useState<LiquidationEvent[]>([]);
  const [socket, setSocket] = useState<Socket | null>(null);

  useEffect(() => {
    const socketConnection = io(apiUrl, {
      path: '/socket.io',
      transports: ['websocket']
    });

    socketConnection.on('connect', () => {
      console.info('Connected to liquidation stream');
    });

    socketConnection.on('liquidation', (event: LiquidationEvent) => {
      setEvents((prev) => [event, ...prev].slice(0, 200));
    });

    socketConnection.on('disconnect', () => {
      console.warn('Disconnected from liquidation stream');
    });

    setSocket(socketConnection);

    return () => {
      socketConnection.disconnect();
      setSocket(null);
    };
  }, [apiUrl]);

  return { events, socket };
}
