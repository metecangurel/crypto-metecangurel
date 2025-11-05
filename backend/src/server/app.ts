import express from 'express';
import cors from 'cors';
import helmet from 'helmet';

import { env } from '../config/env';
import { getRecentLiquidations } from '../services/liquidationStore';

export const app = express();

app.use(express.json());
app.use(cors({ origin: env.corsOrigin }));
app.use(helmet());

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.get('/api/liquidations/recent', async (_req, res, next) => {
  try {
    const data = await getRecentLiquidations();
    res.json({ data });
  } catch (error) {
    next(error);
  }
});

app.use(
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  (err: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
    console.error(err);
    res.status(500).json({ message: 'Internal server error' });
  }
);
