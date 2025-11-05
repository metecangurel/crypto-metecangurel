import http from 'http';

import { env } from './config/env';
import { app } from './server/app';
import { initSocketServer } from './services/socketServer';
import { BinanceLiquidationWorker } from './workers/binanceLiquidationWorker';

const server = http.createServer(app);
const io = initSocketServer(server);

io.on('connection', (socket) => {
  console.log('Socket connected', socket.id);
  socket.on('disconnect', () => console.log('Socket disconnected', socket.id));
});

const worker = new BinanceLiquidationWorker();
worker.start();

worker.on('connected', () => console.log('Connected to Binance liquidation stream'));
worker.on('disconnected', () => console.warn('Disconnected from Binance stream'));
worker.on('error', (error) => console.error('Binance worker error', error));
worker.on('warning', (warning) => console.warn('Binance worker warning', warning));

server.listen(env.port, () => {
  console.log(`Server listening on port ${env.port}`);
});
