import EventEmitter from 'events';
import WebSocket from 'ws';

import { env } from '../config/env';
import { LiquidationEvent, BinanceLiquidationRaw } from '../interfaces/binance';
import { storeLiquidation } from '../services/liquidationStore';
import { getSocketServer } from '../services/socketServer';
import { parseLiquidation } from '../utils/binanceParser';

const MAX_RETRY_DELAY_MS = 30_000;
const HEARTBEAT_INTERVAL_MS = 30_000;

export class BinanceLiquidationWorker extends EventEmitter {
  private ws: WebSocket | null = null;
  private retryCount = 0;
  private heartbeatTimer: NodeJS.Timeout | null = null;

  constructor(private readonly streamUrl: string = env.binanceWsUrl) {
    super();
  }

  public start(): void {
    this.connect();
  }

  public stop(): void {
    this.clearHeartbeat();
    if (this.ws) {
      this.ws.removeAllListeners();
      this.ws.terminate();
      this.ws = null;
    }
  }

  private connect(): void {
    this.ws = new WebSocket(this.streamUrl);

    this.ws.on('open', () => {
      this.retryCount = 0;
      this.emit('connected');
      this.startHeartbeat();
    });

    this.ws.on('message', (data) => {
      this.handleMessage(data.toString());
    });

    this.ws.on('close', () => {
      this.emit('disconnected');
      this.scheduleReconnect();
    });

    this.ws.on('error', (error) => {
      this.emit('error', error);
    });
  }

  private handleMessage(payload: string): void {
    try {
      const parsed = JSON.parse(payload);
      const events = Array.isArray(parsed) ? parsed : [parsed];
      events
        .filter((event): event is BinanceLiquidationRaw => Boolean(event?.o?.s))
        .map((raw) => parseLiquidation(raw))
        .forEach((event) => void this.forwardEvent(event));
    } catch (error) {
      this.emit('error', error);
    }
  }

  private async forwardEvent(event: LiquidationEvent): Promise<void> {
    await storeLiquidation(event);
    try {
      const io = getSocketServer();
      io.emit('liquidation', event);
    } catch (error) {
      // Socket server might not be ready yet; log for visibility
      this.emit('warning', error);
    }
  }

  private scheduleReconnect(): void {
    this.clearHeartbeat();
    const delay = Math.min(2 ** this.retryCount * 1000, MAX_RETRY_DELAY_MS);
    this.retryCount += 1;
    setTimeout(() => this.connect(), delay);
  }

  private startHeartbeat(): void {
    this.clearHeartbeat();
    this.heartbeatTimer = setInterval(() => {
      if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
        return;
      }
      try {
        this.ws.ping();
      } catch (error) {
        this.emit('error', error);
      }
    }, HEARTBEAT_INTERVAL_MS);
  }

  private clearHeartbeat(): void {
    if (this.heartbeatTimer) {
      clearInterval(this.heartbeatTimer);
      this.heartbeatTimer = null;
    }
  }
}
