import { Server as HttpServer } from 'http';
import { Server } from 'socket.io';
import { env } from '../config/env.js';

let ioInstance: Server | null = null;

export function initSocketServer(server: HttpServer): Server {
  ioInstance = new Server(server, {
    cors: {
      origin: env.corsOrigin,
      methods: ['GET', 'POST']
    }
  });
  return ioInstance;
}

export function getSocketServer(): Server {
  if (!ioInstance) {
    throw new Error('Socket server not initialized');
  }
  return ioInstance;
}
